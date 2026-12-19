"""Bringing history back from another database: a broken one, a backup, or the old one after a move."""

from __future__ import annotations

from datetime import timedelta
import sqlite3

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import async_import_statistics, statistics_during_period
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from custom_components.database_doctor import rescue

from .test_doctor import doctor  # noqa: F401


def _old_db(path, rows_by_id: dict[str, list[tuple]], units: dict[str, str], sums: set[str]) -> None:
    con = sqlite3.connect(path)
    con.execute("CREATE TABLE statistics_meta (id INTEGER PRIMARY KEY, statistic_id TEXT, source TEXT, unit_of_measurement TEXT, has_mean INTEGER, has_sum INTEGER, name TEXT)")
    con.execute("CREATE TABLE statistics (id INTEGER PRIMARY KEY, created_ts REAL, metadata_id INTEGER, start_ts REAL, mean REAL, min REAL, max REAL, last_reset_ts REAL, state REAL, sum REAL)")
    for i, (sid, rows) in enumerate(rows_by_id.items(), 1):
        con.execute("INSERT INTO statistics_meta VALUES (?, ?, 'recorder', ?, ?, ?, NULL)", (i, sid, units[sid], sid not in sums, sid in sums))
        for t, mean, state, total in rows:
            con.execute("INSERT INTO statistics (created_ts, metadata_id, start_ts, mean, min, max, last_reset_ts, state, sum) VALUES (0, ?, ?, ?, ?, ?, NULL, ?, ?)",
                        (i, t, mean, mean, mean, state, total))
    con.commit()
    con.close()


def test_merge_shift_follows_the_meter():
    # old meter ended at sum 48 (reading 148); new one started at sum 1 with reading 160: 12 kWh used across the gap
    assert rescue.merge_shift({"sum": 48, "state": 148}, {"sum": 1, "state": 160}) == 48 + 12 - 1
    # no readings: the first hour here counted from 0
    assert rescue.merge_shift({"sum": 48, "state": None}, {"sum": 1, "state": None}) == 48


async def test_brings_back_only_missing_hours_and_joins_the_meter(recorder_mock, hass: HomeAssistant, doctor, tmp_path) -> None:  # noqa: F811
    hass.config.config_dir = str(tmp_path)
    now = dt_util.utcnow().replace(minute=0, second=0, microsecond=0)
    old_start = now - timedelta(days=5)
    meter = [((old_start + timedelta(hours=i)).timestamp(), None, 100.0 + i, float(i)) for i in range(49)]
    temp = [((old_start + timedelta(hours=i)).timestamp(), 20.0 + i % 3, None, None) for i in range(49)]
    _old_db(tmp_path / "home-assistant_v2.db.corrupt.2026-12-15T10:00:00+00:00",
            {"sensor.fridge_energy": meter, "sensor.temp": temp, "sensor.gone": temp[:3]},
            {"sensor.fridge_energy": "kWh", "sensor.temp": "°C", "sensor.gone": "°C"}, {"sensor.fridge_energy"})
    # this database started again two days ago: the meter counts from 0
    new_start = now - timedelta(hours=10)
    async_import_statistics(hass, {"has_sum": True, "mean_type": 0, "name": "Fridge", "source": "recorder", "statistic_id": "sensor.fridge_energy",
                                   "unit_class": "energy", "unit_of_measurement": "kWh"},
                            [{"start": new_start + timedelta(hours=i), "sum": 1.0 + i, "state": 160.0 + i} for i in range(5)])
    async_import_statistics(hass, {"has_sum": False, "mean_type": 1, "name": "Temp", "source": "recorder", "statistic_id": "sensor.temp",
                                   "unit_class": "temperature", "unit_of_measurement": "°C"},
                            [{"start": new_start, "mean": 21.0, "min": 21.0, "max": 21.0}])
    await async_wait_recording_done(hass)

    sources = await doctor.rescue.async_sources()
    assert [s["kind"] for s in sources] == ["corrupt"]
    scan = await doctor.rescue.async_scan(sources[0]["id"])
    assert {x["statistic_id"]: x["hours"] for x in scan["items"]} == {"sensor.fridge_energy": 49, "sensor.temp": 49}
    assert scan["missing"] == 1
    await doctor.rescue.async_bring(sources[0]["id"], None)
    await async_wait_recording_done(hass)
    assert doctor.rescue.status["state"] == "done" and doctor.rescue.status["hours"] == 98

    stats = await get_instance(hass).async_add_executor_job(
        statistics_during_period, hass, old_start - timedelta(hours=1), None, {"sensor.fridge_energy", "sensor.temp"}, "hour", None, {"sum", "state", "mean"})
    fridge = stats["sensor.fridge_energy"]
    assert len(fridge) == 54 and fridge[48]["sum"] == 48.0
    # where the two meet: the 12 kWh the meter counted across the gap, no jump back
    assert fridge[49]["sum"] - fridge[48]["sum"] == 160.0 - 148.0
    assert fridge[50]["sum"] - fridge[49]["sum"] == 1.0
    assert len(stats["sensor.temp"]) == 50 and stats["sensor.temp"][-1]["mean"] == 21.0  # its own hour untouched
    assert not (tmp_path / rescue.WORK).exists()


def test_backup_database_is_found_and_taken_out(tmp_path):
    import io
    import json
    import tarfile

    db = tmp_path / "src.db"
    _old_db(db, {"sensor.x": [(0.0, 1.0, None, None)]}, {"sensor.x": "°C"}, set())
    inner = io.BytesIO()
    with tarfile.open(fileobj=inner, mode="w:gz") as t:
        t.add(db, arcname="data/home-assistant_v2.db")
    backups = tmp_path / "backup"
    backups.mkdir()
    with tarfile.open(backups / "abc.tar", "w") as t:
        meta = json.dumps({"name": "Nightly", "date": "2026-11-01T03:00:00+00:00", "protected": False}).encode()
        for name, data in (("./backup.json", meta), ("./homeassistant.tar.gz", inner.getvalue())):
            info = tarfile.TarInfo(name)
            info.size = len(data)
            t.addfile(info, io.BytesIO(data))
    found = rescue.find_sources(str(tmp_path), "sqlite:////nowhere.db", str(backups))
    assert [(s["kind"], s["name"], s["encrypted"]) for s in found if s["kind"] == "backup"] == [("backup", "Nightly", False)]
    url, work = rescue.open_source(str(tmp_path), "backup:abc.tar", str(backups))
    assert "sensor.x" in rescue.read_meta(url)
    assert work and (tmp_path / rescue.WORK / "home-assistant_v2.db").exists()


async def test_stuck_clean_up_is_found(recorder_mock, hass: HomeAssistant) -> None:
    import time
    from unittest.mock import patch

    from custom_components.database_doctor import health

    with patch.object(health, "_oldest_state", return_value=time.time() - 40 * 86400):
        found = await health.async_health(hass, 1000)
    stuck = next(h for h in found if h["key"] == "purge_stuck")
    assert stuck["data"]["days"] >= 39 and stuck["fix"] == "purge"
    with patch.object(health, "_oldest_state", return_value=time.time() - 5 * 86400):
        assert not any(h["key"] == "purge_stuck" for h in await health.async_health(hass, 1000))
