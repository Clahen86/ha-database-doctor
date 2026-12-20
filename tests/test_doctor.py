"""Database Doctor against a real recorder database (SQLite in memory)."""

from __future__ import annotations

from datetime import timedelta
from unittest.mock import patch

import pytest

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import async_import_statistics, statistics_during_period
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from custom_components.database_doctor import energy
from custom_components.database_doctor.const import DOMAIN


@pytest.fixture
async def doctor(recorder_mock, hass: HomeAssistant):
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry.runtime_data


def _hours(n: int) -> list:
    start = (dt_util.utcnow() - timedelta(hours=n + 2)).replace(minute=0, second=0, microsecond=0)
    return [start + timedelta(hours=i) for i in range(n)]


async def _meter(hass: HomeAssistant, statistic_id: str, changes: list[float], skip: set[int] = frozenset()) -> None:
    metadata = {
        "has_sum": True, "mean_type": 0, "name": "Fridge", "source": "recorder",
        "statistic_id": statistic_id, "unit_class": "energy", "unit_of_measurement": "kWh",
    }
    total, rows = 0.0, []
    for n, (hour, change) in enumerate(zip(_hours(len(changes)), changes, strict=True)):
        total += change
        if n not in skip:  # a missing hour: the meter was away
            rows.append({"start": hour, "sum": total, "state": total})
    hass.states.async_set(statistic_id, str(total), {"unit_of_measurement": "kWh", "state_class": "total_increasing"})
    async_import_statistics(hass, metadata, rows)
    await async_wait_recording_done(hass)


def _changes(hass: HomeAssistant, statistic_id: str) -> list[float]:
    start = dt_util.utcnow() - timedelta(days=10)
    rows = statistics_during_period(hass, start, None, {statistic_id}, "hour", None, {"change"})[statistic_id]
    return [round(r["change"], 3) for r in rows]


async def test_finds_and_fixes_a_spike_and_a_negative_hour_and_undoes(recorder_mock, hass: HomeAssistant, doctor) -> None:
    changes = [0.1] * 60
    changes[30] = 50.0  # a meter that suddenly reports 50 kWh in one hour
    changes[45] = -3.0  # and a reset that went negative
    await _meter(hass, "sensor.fridge_energy", changes)
    with patch.object(energy, "async_energy_statistics", return_value=({"sensor.fridge_energy": "device"}, {})):
        overview = await doctor.async_overview(fresh=True)
    issues = overview["energy_issues"]
    assert sorted(i["kind"] for i in issues) == ["negative", "spike"]
    spike = next(i for i in issues if i["kind"] == "spike")
    assert spike["value"] == 50.0 and spike["expected"] == 0.1

    result = await doctor.async_fix_energy([i["id"] for i in issues])
    await async_wait_recording_done(hass)
    assert result["fixed"] == 2
    fixed = await get_instance(hass).async_add_executor_job(_changes, hass, "sensor.fridge_energy")
    assert max(fixed) == 0.1 and min(fixed) >= 0  # every hour is normal now

    assert await doctor.async_undo(result["id"])
    await async_wait_recording_done(hass)
    back = await get_instance(hass).async_add_executor_job(_changes, hass, "sensor.fridge_energy")
    assert 50.0 in back and -3.0 in back


async def test_analysis_counts_rows_and_finds_deleted_and_busy_unused(recorder_mock, hass: HomeAssistant, doctor) -> None:
    registry = er.async_get(hass)
    registry.async_get_or_create("sensor", "test", "t", suggested_object_id="stue_temperatur")
    assert await async_setup_component(
        hass, "automation",
        {"automation": {"alias": "Varmt", "triggers": {"trigger": "state", "entity_id": "sensor.stue_temperatur"}, "actions": []}},
    )
    for i in range(30):
        hass.states.async_set("sensor.stue_temperatur", str(20 + i % 3))
        hass.states.async_set("sensor.signal_linkquality", str(100 + i))
        hass.states.async_set("sensor.old_thing", str(i))
    await async_wait_recording_done(hass)
    hass.states.async_remove("sensor.old_thing")  # gone: no state, no registry entry …
    await hass.async_block_till_done()
    # … and nothing written for days (a sensor that is only missing since a restart is not "deleted").
    import custom_components.database_doctor.analysis as analysis

    overview = await doctor.async_overview(fresh=True)
    assert not {e["entity_id"]: e for e in overview["entities"]}["sensor.old_thing"]["deleted"]
    real_time = analysis.time.time

    with patch("custom_components.database_doctor.doctor.BUSY_PER_DAY", 0), patch(
        "custom_components.database_doctor.doctor.TRIM_KEEP_DAYS", 0
    ), patch.object(analysis.time, "time", lambda: real_time() + 4 * 86400):
        overview = await doctor.async_overview(fresh=True)
    by_id = {e["entity_id"]: e for e in overview["entities"]}
    assert by_id["sensor.stue_temperatur"]["rows"] >= 3
    assert by_id["sensor.stue_temperatur"]["used_in"][0]["kind"] == "automation"
    assert by_id["sensor.signal_linkquality"]["group"] == "signals"
    assert by_id["sensor.old_thing"]["deleted"]
    suggestion = overview["suggestion"]
    assert suggestion["deleted"] == ["sensor.old_thing"]
    # An automation only needs the value now, so even its old history can be trimmed; only history users are kept.
    assert "sensor.signal_linkquality" in suggestion["trim"] and "sensor.stue_temperatur" in suggestion["trim"]
    assert not by_id["sensor.stue_temperatur"]["history_used"]

    result = await doctor.async_cleanup(suggestion["deleted"], [], 0)
    await async_wait_recording_done(hass)
    assert result["deleted"] == 1
    record = doctor.history[-1]
    assert record["rows_before"] >= 30 and record["rows_after"] == 0 and not record["finished"]
    await doctor.async_resume_cleanups()  # what happens at start after a restart: safe to repeat
    await async_wait_recording_done(hass)
    overview = await doctor.async_overview(fresh=True)
    assert "sensor.old_thing" not in {e["entity_id"] for e in overview["entities"]}
    assert overview["cleaning"] is None and doctor.history[-1]["finished"]  # all rows gone: done


async def test_fills_a_gap_and_fixes_the_price_of_the_same_hour(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """A meter away for 4 hours gets its jump spread over them; a spike's cost hour is fixed together with it."""
    changes = [0.5] * 60
    changes[36:40] = [0.0] * 4  # the meter is away for 4 hours …
    changes[40] = 2.5  # … and then reports those 4 hours and this one at once: 5 x 0.5
    await _meter(hass, "sensor.heat_pump_energy", changes, skip={36, 37, 38, 39})
    spiky = [0.2] * 60
    spiky[20] = 80.0
    await _meter(hass, "sensor.grid_energy", spiky)
    cost = [0.5] * 60
    cost[20] = 200.0
    await _meter(hass, "sensor.grid_energy_cost", cost)
    stats = {"sensor.heat_pump_energy": "device", "sensor.grid_energy": "grid", "sensor.grid_energy_cost": "grid"}
    with patch.object(energy, "async_energy_statistics", return_value=(stats, {"sensor.grid_energy_cost": "sensor.grid_energy"})):
        overview = await doctor.async_overview(fresh=True)
    by_stat = {i["statistic_id"]: i for i in overview["energy_issues"]}
    gap = by_stat["sensor.heat_pump_energy"]
    assert gap["kind"] == "gap" and gap["missing"] == 4
    assert by_stat["sensor.grid_energy_cost"]["cost_of"] == "sensor.grid_energy"

    # The user ticks the gap and the grid spike; the grid's cost of that hour comes along.
    result = await doctor.async_fix_energy([gap["id"], by_stat["sensor.grid_energy"]["id"]])
    await async_wait_recording_done(hass)
    assert result["fixed"] == 3
    heat = await get_instance(hass).async_add_executor_job(_changes, hass, "sensor.heat_pump_energy")
    assert max(heat) == 0.5 and len(heat) == 60
    price = await get_instance(hass).async_add_executor_job(_changes, hass, "sensor.grid_energy_cost")
    assert max(price) == 0.5

    assert await doctor.async_undo(result["id"])
    await async_wait_recording_done(hass)
    heat = await get_instance(hass).async_add_executor_job(_changes, hass, "sensor.heat_pump_energy")
    assert 2.5 in heat and heat.count(0.0) == 4


@pytest.mark.parametrize("expected_lingering_timers", [True])  # the MQTT test client
async def test_rates_only_slow_sensor_devices_and_undo(recorder_mock, hass: HomeAssistant, doctor, mqtt_mock) -> None:
    """Sensor-only Zigbee2MQTT devices get Zigbee2MQTT's throttle; plugs never; unused signals are switched off."""
    from homeassistant.helpers import device_registry as dr

    mqtt_entry = hass.config_entries.async_entries("mqtt")[0]
    devices, registry = dr.async_get(hass), er.async_get(hass)

    def device(ieee: str, name: str, entities: list[tuple[str, str, str | None]]) -> None:
        d = devices.async_get_or_create(config_entry_id=mqtt_entry.entry_id, identifiers={("mqtt", f"zigbee2mqtt_{ieee}")}, name=name)
        for domain, object_id, device_class in entities:
            registry.async_get_or_create(domain, "mqtt", f"{ieee}_{object_id}", suggested_object_id=f"{name}_{object_id}",
                                         device_id=d.id, config_entry=mqtt_entry, original_device_class=device_class)

    device("0x00158d0001a2b3c4", "gang", [("sensor", "temperature", "temperature"), ("sensor", "linkquality", None)])
    device("0x00158d0001a2b3c5", "stue", [("sensor", "temperature", "temperature")])
    device("0x00158d0001a2b3c6", "stik", [("switch", "switch", None), ("sensor", "power", "power")])
    assert await async_setup_component(
        hass, "automation",
        {"automation": {"alias": "Varme", "triggers": {"trigger": "state", "entity_id": "sensor.stue_temperature"}, "actions": []}},
    )
    for i in range(5):
        for e in ("sensor.gang_temperature", "sensor.stue_temperature", "sensor.gang_linkquality", "sensor.stik_power"):
            hass.states.async_set(e, str(20 + i))
    await async_wait_recording_done(hass)

    with patch("custom_components.database_doctor.rates.async_throttles", return_value={}):
        plan = await doctor.async_rates()
        assert [g["key"] for g in plan["groups"]] == ["climate"]  # the plug is never slowed down
        assert {d["name"] for d in plan["groups"][0]["devices"]} == {"gang", "stue"}
        mqtt_mock.async_publish.reset_mock()
        result = await doctor.async_set_rates({"climate": "rare", "signals": "off"})
    assert result["devices"] == 2 and result["signals"] == 1
    sent = {c.args[1]: c.args[0] for c in mqtt_mock.async_publish.call_args_list}
    assert sent['{"id": "0x00158d0001a2b3c4", "options": {"throttle": 300}}'] == "zigbee2mqtt/bridge/request/device/options"
    assert '{"id": "0x00158d0001a2b3c5", "options": {"throttle": 30}}' in sent  # used in an automation: never "rare"
    assert registry.async_get("sensor.gang_linkquality").disabled_by is er.RegistryEntryDisabler.USER

    mqtt_mock.async_publish.reset_mock()
    assert await doctor.async_undo(result["id"])
    sent = {c.args[1] for c in mqtt_mock.async_publish.call_args_list}
    assert '{"id": "0x00158d0001a2b3c4", "options": {"throttle": 0}}' in sent
    assert registry.async_get("sensor.gang_linkquality").disabled_by is None


async def test_settings_retention_health_energy_devices_and_history(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """Retention purges only what no graph needs; meters are added to Energy and taken out on undo."""
    from homeassistant.components.energy.data import async_get_manager

    assert await async_setup_component(hass, "energy", {})
    hass.states.async_set("sensor.signal_linkquality", "100")
    hass.states.async_set("sensor.oven_energy", "5", {"device_class": "energy", "state_class": "total_increasing", "unit_of_measurement": "kWh"})
    await async_wait_recording_done(hass)

    settings = doctor.set_settings({"retention": {"signals": 3}, "weekly_report": True, "nonsense": 1})
    assert settings["retention"] == {"signals": 3} and settings["weekly_report"] and "nonsense" not in settings
    calls = []

    async def purge(call):
        calls.append(dict(call.data))

    hass.services.async_register("recorder", "purge_entities", purge)
    await doctor._async_nightly()
    assert calls and calls[0]["keep_days"] == 3 and "sensor.signal_linkquality" in calls[0]["entity_id"]

    overview = await doctor.async_overview(fresh=True)
    assert any(h["key"] == "keep_days" for h in overview["health"])
    extra = await doctor.async_energy_extra()
    assert isinstance(extra["validation"], list)

    result = await doctor.async_add_to_energy(["sensor.oven_energy"])
    manager = await async_get_manager(hass)
    assert {"stat_consumption": "sensor.oven_energy"} in manager.data["device_consumption"]
    assert doctor.history_view()[0]["kind"] == "energy_devices"
    assert await doctor.async_undo(result["id"])
    assert not manager.data["device_consumption"]


async def test_growth_starts_from_hourly_samples(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """Before two days are measured, the growth comes from the hourly samples (and is marked provisional)."""
    doctor.sizes, doctor.samples = {}, [[1000.0, 1_000_000_000], [1000.0 + 7200, 1_010_000_000]]
    assert doctor.growth() == pytest.approx(120_000_000)
    doctor.samples = [[1000.0, 1_000_000_000]]
    assert doctor.growth() is None
    doctor.sizes = {"2026-11-01": 1_000_000_000, "2026-11-03": 1_100_000_000}
    assert doctor.growth() == pytest.approx(50_000_000)


async def test_growth_ignores_the_cleanup_and_a_reading_mid_repack(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """#185: 4.5 GB cleaned to 2.6 GB, one reading of 14.1 GB during the repack - the growth must not say 20 GB a day."""
    import time as _t

    at = _t.time() - 10 * 3600
    doctor.history = [{"id": "c", "kind": "cleanup", "at": at, "undone": False, "finished": True, "repacked": True}]
    day = _t.strftime("%Y-%m-%d", _t.localtime(at - 86400))
    doctor.sizes = {day: 4_500_000_000}
    doctor.samples = [[at - 3600, 4_500_000_000], [at + 1800, 14_100_000_000], [at + 3 * 3600, 2_600_000_000],
                      [at + 6 * 3600, 2_602_000_000], [at + 9 * 3600, 2_604_000_000]]
    growth = doctor.growth()
    assert growth is not None and 0 <= growth < 50_000_000
    # A new reading mid-repack isn't kept at all
    doctor.history[0].update(repacked=False, repack_started=_t.time() - 60)
    n = len(doctor.samples)
    await doctor._async_note_size()
    assert len(doctor.samples) == n


async def test_opens_at_once_with_the_last_picture(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """An older picture comes back at once (marked stale) and survives a restart through the store."""
    first = await doctor.async_overview(fresh=True)
    doctor._cache = (first["at"] - 3600, first)
    again = await doctor.async_overview(allow_stale=True)
    assert again["stale"] and again["at"] == first["at"]
    await doctor.store.async_save({"overview": first})
    from custom_components.database_doctor.doctor import Doctor

    other = Doctor(hass)
    await other.async_load()
    assert (await other.async_overview(allow_stale=True))["at"] == first["at"]
    other.async_stop()


async def test_reads_yaml_and_outside_code_for_history(recorder_mock, hass: HomeAssistant, doctor, tmp_path) -> None:
    """A YAML statistics sensor and an AppDaemon get_history read history; a template only the value; protect wins."""
    hass.config.config_dir = str(tmp_path)
    (tmp_path / "configuration.yaml").write_text(
        "sensor:\n  - platform: statistics\n    name: Snit\n    entity_id: sensor.ude_temp\n    state_characteristic: mean\n"
        "template:\n  - sensor:\n      - name: Dobbelt\n        state: \"{{ states('sensor.stue_temp') | float * 2 }}\"\n"
        "# sensor.kun_kommentar is only mentioned in a comment\n"
    )
    (tmp_path / "appdaemon" / "apps").mkdir(parents=True)
    (tmp_path / "appdaemon" / "apps" / "app.py").write_text(
        "WEATHER = 'weather.hjem'\nclass A:\n    def run(self):\n        h = self.get_history(WEATHER, days=1)\n"
        "        x = self.get_state('sensor.kun_vaerdi')\n"
    )
    for e in ("sensor.ude_temp", "sensor.stue_temp", "weather.hjem", "sensor.kun_vaerdi", "sensor.kun_kommentar"):
        hass.states.async_set(e, "1")
    await async_wait_recording_done(hass)
    doctor.set_settings({"protect": ["sensor.kun_kommentar"]})
    overview = await doctor.async_overview(fresh=True)
    by_id = {e["entity_id"]: e for e in overview["entities"]}
    assert by_id["sensor.ude_temp"]["history_used"]
    assert by_id["sensor.stue_temp"]["used_in"] and not by_id["sensor.stue_temp"]["history_used"]
    assert by_id["weather.hjem"]["history_used"]
    assert by_id["sensor.kun_vaerdi"]["used_in"][0]["kind"] == "outside" and not by_id["sensor.kun_vaerdi"]["history_used"]
    assert not by_id["sensor.kun_kommentar"]["used_in"] and by_id["sensor.kun_kommentar"]["protected"]
    assert "appdaemon" in overview["usage"]["outside_read"]


async def test_keep_it_like_this_rule_skips_what_comes_into_use(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """A clean-up can become a rule: every night the same entities keep the same days - unless they come into use."""
    for e in ("sensor.keba_current", "sensor.other_busy"):
        hass.states.async_set(e, "1")
    await async_wait_recording_done(hass)
    await doctor.async_overview(fresh=True)
    await doctor.async_cleanup([], ["sensor.keba_current", "sensor.other_busy"], 3, repack=False)
    assert doctor.settings["keep"] == {"sensor.keba_current": 3, "sensor.other_busy": 3}

    calls = []

    async def purge(call):
        calls.append(dict(call.data))

    hass.services.async_register("recorder", "purge_entities", purge)
    doctor.set_settings({"protect": ["sensor.other_busy"]})  # the user starts to need its history
    await doctor._async_nightly()
    assert calls == [{"entity_id": ["sensor.keba_current"], "keep_days": 3}]

    doctor.set_settings({"keep": {"sensor.keba_current": None, "sensor.other_busy": 3}})  # "Keep everything again"
    assert doctor.settings["keep"] == {"sensor.other_busy": 3}
    overview = await doctor.async_overview(fresh=True)
    by_id = {e["entity_id"]: e for e in overview["entities"]}
    assert by_id["sensor.other_busy"]["keep_days"] == 3 and not by_id["sensor.keba_current"]["keep_days"]
    by_id = {e["entity_id"]: e for e in overview["entities"]}
    assert by_id["sensor.other_busy"]["keep_days"] == 3 and not by_id["sensor.keba_current"]["keep_days"]


def test_ieee_three_part_identifier():
    from types import SimpleNamespace

    from custom_components.database_doctor.rates import ieee

    dev = SimpleNamespace(identifiers={("ventwise", "01M5", "3674"), ("mqtt", "zigbee2mqtt_0x00158d0001a2b3c4")})
    assert ieee(dev) == "0x00158d0001a2b3c4"
    assert ieee(SimpleNamespace(identifiers={("ventwise", "01M5", "3674")})) is None


def test_button_with_only_sensors_stays_instant(hass):
    from types import SimpleNamespace

    from custom_components.database_doctor.rates import _group

    def e(eid):
        return SimpleNamespace(entity_id=eid, domain=eid.split(".")[0], disabled_by=None, device_class=None,
                               original_device_class=None)

    assert _group([e("sensor.remote_battery"), e("sensor.remote_action")], hass) is None
    assert _group([e("sensor.plug_power")], hass) is not None


def test_remote_database_free_space_unknown():
    from custom_components.database_doctor.analysis import _local

    assert _local("mysql://u:p@core-mariadb/homeassistant")
    assert _local("postgresql://u:p@77b2833f-timescaledb/homeassistant")
    assert not _local("postgresql://u:p@192.168.1.5:5432/homeassistant")


async def test_checked_again_right_before_anything_is_removed(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """What the list showed can be old: one that came back, or is marked Never touch since, is left alone."""
    hass.states.async_set("sensor.came_back", "1")
    doctor.settings["protect"] = ["sensor.kept"]
    result = await doctor.async_cleanup(["sensor.came_back", "sensor.kept", "sensor.really_gone"], ["sensor.kept"], 7)
    assert result["deleted"] == 1 and sorted(result["refused"]) == ["sensor.came_back", "sensor.kept", "sensor.kept"]
    record = doctor.history[-1]
    assert record["deleted"] == ["sensor.really_gone"] and record["trim"] == []


async def test_a_backup_that_cant_be_made_removes_nothing(recorder_mock, hass: HomeAssistant, doctor) -> None:
    result = await doctor.async_cleanup(["sensor.really_gone"], [], 0, backup=True)
    assert result == {"error": "no_backup"}


async def test_resumed_after_a_restart_keeps_the_days_since(recorder_mock, hass: HomeAssistant, doctor) -> None:
    import time as _t

    doctor.history.append({"id": "x", "at": _t.time() - 2.5 * 86400 + 86400 * 1.6, "kind": "cleanup", "deleted": [],
                           "trim": ["sensor.busy"], "keep_days": 7, "undone": False})
    seen = []

    async def purge(record):
        seen.append(record)

    with patch.object(doctor, "_async_purge", purge):
        await doctor.async_resume_cleanups()
    assert seen and seen[0]["keep_days"] == 8 and seen[0]["trim"] == ["sensor.busy"]


async def test_every_statistic_the_energy_dashboard_names_is_protected(recorder_mock, hass: HomeAssistant, doctor) -> None:
    assert await async_setup_component(hass, "energy", {})
    from homeassistant.components.energy.data import async_get_manager

    manager = await async_get_manager(hass)
    await manager.async_update({"energy_sources": [{"type": "battery", "stat_energy_from": "sensor.b_out",
                                                    "stat_energy_to": "sensor.b_in", "stat_rate": "sensor.b_power"}]})
    got = await energy.async_protected_statistics(hass)
    assert {"sensor.b_out", "sensor.b_in", "sensor.b_power"} <= got


def test_appliance_runs_are_not_spikes() -> None:
    """#5: a washing machine idle for days, then 1.0-1.6 kWh in an hour now and then - real use, not wrong numbers.
    A one-off jump of a meter's whole total is still found."""
    from custom_components.database_doctor.energy import _issues

    rows, total = [], 0.0
    for h in range(24 * 30):
        change = 0.001
        if h % 70 == 10:
            change = 1.0 + (h % 7) / 10  # a wash: 1.0-1.6 kWh
        total += change
        rows.append({"start": 1_700_000_000 + h * 3600, "change": change, "sum": total, "state": total})
    assert not [i for i in _issues("sensor.washing_machine_energy", rows, "kWh") if i["kind"] == "spike"]
    rows[400]["change"] = 250.0  # the meter's whole total, once
    spikes = [i for i in _issues("sensor.washing_machine_energy", rows, "kWh") if i["kind"] == "spike"]
    assert [i["start"] for i in spikes] == [rows[400]["start"]]


async def test_a_busy_sensor_doesnt_keep_the_cleanup_running(recorder_mock, hass: HomeAssistant, doctor) -> None:
    """15 hours after the start a busy sensor has written its rows again: the clean-up is done, not stuck at 94 %."""
    import time

    t0 = time.time() - 15 * 3600
    doctor.history.append({"id": "x", "kind": "cleanup", "at": t0, "deleted": [], "trim": ["sensor.load"], "keep_days": 7,
                           "rows_before": 735375, "rows_after": 103985, "finished": False, "repack": False})
    ents = {"sensor.load": {"rows": 113000, "per_day": 14855}}
    assert doctor._cleaning(ents) is None and doctor.history[-1]["finished"]


async def test_a_cleanup_with_no_fewer_rows_for_two_hours_is_done(recorder_mock, hass: HomeAssistant, doctor) -> None:
    import time

    doctor.history.append({"id": "y", "kind": "cleanup", "at": time.time() - 4 * 3600, "deleted": [], "trim": ["sensor.a"],
                           "keep_days": 7, "rows_before": 100000, "rows_after": 1000, "finished": False, "repack": False})
    ents = {"sensor.a": {"rows": 60000, "per_day": 100}}
    assert doctor._cleaning(ents) is not None  # still going
    doctor.history[-1]["low_at"] -= 3 * 3600  # 3 hours without fewer rows
    assert doctor._cleaning(ents) is None and doctor.history[-1]["finished"]
