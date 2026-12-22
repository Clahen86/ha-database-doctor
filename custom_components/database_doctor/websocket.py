"""The panel's commands."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import CONF_AI, DOMAIN
from .doctor import Doctor


@callback
def async_setup(hass: HomeAssistant) -> None:
    for command in (ws_overview, ws_fix_energy, ws_cleanup, ws_history, ws_undo, ws_rates, ws_set_rates, ws_explain, ws_settings, ws_energy_extra, ws_fix_validation, ws_add_to_energy, ws_set_settings, ws_backup, ws_stop_saving, ws_repack,
                    ws_rescue_sources, ws_rescue_scan, ws_rescue_bring, ws_rescue_status, ws_purge_now, ws_move_info, ws_disk, ws_disk_action):
        websocket_api.async_register_command(hass, command)


def _doctor(hass: HomeAssistant) -> Doctor | None:
    entry = next(iter(hass.config_entries.async_loaded_entries(DOMAIN)), None)
    return entry.runtime_data if entry else None


def _not_loaded(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], "not_loaded", "Database Doctor is not set up")


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/overview", vol.Optional("fresh", default=False): bool,
     vol.Optional("stale", default=True): bool}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_overview(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_overview(msg["fresh"], allow_stale=msg["stale"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/fix_energy", vol.Required("issues"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_fix_energy(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_fix_energy(msg["issues"]))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/cleanup",
        vol.Optional("deleted", default=[]): [str],
        vol.Optional("trim", default=[]): [str],
        vol.Optional("keep_days", default=3): vol.All(int, vol.Range(min=0, max=365)),
        vol.Optional("backup", default=False): bool,
        vol.Optional("repack", default=True): bool,
        vol.Optional("keep_rule", default=True): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_cleanup(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    result = await doctor.async_cleanup(msg["deleted"], msg["trim"], msg["keep_days"], msg["backup"], msg["repack"], msg["keep_rule"])
    if "error" in result:  # nothing was removed: said as an error, so the panel never shows "Cleaned up"
        connection.send_error(msg["id"], result["error"], result["error"])
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/history"})
@websocket_api.require_admin
@callback
def ws_history(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], doctor.history_view())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/undo", vol.Required("record"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_undo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], {"undone": await doctor.async_undo(msg["record"])})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rates"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_rates(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_rates())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_rates",
        vol.Required("levels"): {str: vol.In(["often", "normal", "rare", "on", "off"])},
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_rates(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_set_rates(msg["levels"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/explain"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_explain(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = next(iter(hass.config_entries.async_loaded_entries(DOMAIN)), None)
    if entry is None or not (ai := entry.options.get(CONF_AI)):
        connection.send_error(msg["id"], "no_ai", "No AI chosen (Configure on the integration)")
        return
    try:
        text = await entry.runtime_data.async_explain(ai, hass.config.language)
    except Exception as err:  # noqa: BLE001 - shown in the panel
        connection.send_error(msg["id"], "ai_failed", str(err))
        return
    connection.send_result(msg["id"], {"text": text})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/settings"})
@websocket_api.require_admin
@callback
def ws_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = next(iter(hass.config_entries.async_loaded_entries(DOMAIN)), None)
    connection.send_result(msg["id"], {
        "ai": bool(entry and entry.options.get(CONF_AI)),
        "backup": hass.services.has_service("backup", "create_automatic"),
        "mqtt": "mqtt" in hass.config.components,
        **(entry.runtime_data.get_settings() if entry else {}),
    })


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_settings",
        vol.Optional("overrides"): {str: vol.In(["often", "normal", "rare", "never"])},
        vol.Optional("auto_new"): bool,
        vol.Optional("retention"): {str: vol.Any(None, vol.All(int, vol.Range(min=1, max=365)))},
        vol.Optional("exclude"): [str],
        vol.Optional("protect"): [str],
        vol.Optional("keep"): {str: vol.Any(None, vol.All(int, vol.Range(min=1, max=365)))},
        vol.Optional("notify_energy"): bool,
        vol.Optional("weekly_report"): bool,
        vol.Optional("notify_disk"): bool,
    }
)
@websocket_api.require_admin
@callback
def ws_set_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    changes = {k: v for k, v in msg.items() if k not in ("id", "type")}
    connection.send_result(msg["id"], doctor.set_settings(changes))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/energy_extra"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_energy_extra(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_energy_extra())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/fix_validation", vol.Required("issues"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_fix_validation(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_fix_validation(msg["issues"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/add_to_energy", vol.Required("statistics"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_add_to_energy(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_add_to_energy(msg["statistics"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/backup"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_backup(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    if not doctor.backup_has_database():
        # A backup without the database can't bring removed history back: say so, and nothing is cleaned up
        connection.send_error(msg["id"], "backup_without_database", "backup_without_database")
        return
    connection.send_result(msg["id"], {"backup": await doctor.async_backup()})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/stop_saving", vol.Required("entities"): [str]})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_stop_saving(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_stop_saving(msg["entities"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/repack", vol.Required("record"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_repack(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Make the file smaller now, for a clean-up that is done but not repacked."""
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    record = next((r for r in doctor.history if r["id"] == msg["record"] and r["kind"] == "cleanup"), None)
    if record is None:
        connection.send_error(msg["id"], "not_found", "No such clean-up")
        return
    record.pop("repacked", None)
    record.pop("repack_skipped", None)
    await doctor._async_repack(record, manual=True)
    connection.send_result(msg["id"], {"repacking": record.get("repacked") is False, "skipped": record.get("repack_skipped")})


# ---------- bring history back, a stuck clean-up, moving the database (rescue.py) ----------

@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rescue_sources"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_rescue_sources(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], {"sources": await doctor.rescue.async_sources(), "status": doctor.rescue.status})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rescue_scan", vol.Required("source"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_rescue_scan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    try:
        connection.send_result(msg["id"], await doctor.rescue.async_scan(msg["source"]))
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
    except Exception as err:  # noqa: BLE001 - e.g. a database server that can't be reached
        connection.send_error(msg["id"], "unreadable", str(err)[:200])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rescue_bring", vol.Required("source"): str,
                                  vol.Optional("ids"): [str], vol.Optional("backup", default=True): bool})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_rescue_bring(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Brought in in the background (it can take minutes): rescue_status says how far."""
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    if doctor.rescue.status.get("state") == "running":
        return connection.send_error(msg["id"], "busy", "Already running")
    if msg["backup"] and not await doctor.async_backup():
        return connection.send_error(msg["id"], "no_backup", "No backup could be made")
    doctor.rescue.status = {"state": "running", "done": 0, "total": 0, "hours": 0, "failed": 0}
    hass.async_create_background_task(doctor.rescue.async_bring(msg["source"], msg.get("ids")), f"{DOMAIN} rescue")
    connection.send_result(msg["id"], {"started": True})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/rescue_status"})
@websocket_api.require_admin
@callback
def ws_rescue_status(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    doctor = _doctor(hass)
    connection.send_result(msg["id"], doctor.rescue.status if doctor else {"state": "idle"})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/purge_now"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_purge_now(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The recorder's own clean-up started again by hand, with its own setting (a clean-up that didn't finish)."""
    from homeassistant.components.recorder import get_instance

    keep = get_instance(hass).keep_days
    await hass.services.async_call("recorder", "purge", {"keep_days": keep, "repack": False}, blocking=False)
    connection.send_result(msg["id"], {"keep_days": keep})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/move_info"})
@websocket_api.require_admin
@callback
def ws_move_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Where the database is now - the guide for moving it says what to do from there."""
    from homeassistant.components.recorder import get_instance

    url = get_instance(hass).db_url
    engine = "sqlite" if url.startswith("sqlite") else "mariadb" if url.startswith("mysql") else "postgresql" if url.startswith("postgres") else "other"
    mariadb = any(s.entity_id.startswith("update.mariadb") for s in hass.states.async_all("update"))
    connection.send_result(msg["id"], {"engine": engine, "mariadb_addon": mariadb})


# ---------- the whole disk (disk.py) ----------

@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/disk", vol.Optional("fresh", default=False): bool})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_disk(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    connection.send_result(msg["id"], await doctor.async_disk(msg["fresh"]))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/disk_action",
    vol.Required("action"): vol.In(["restart_app", "clear", "keep_copies", "delete_backup"]),
    vol.Optional("target"): str,
    vol.Optional("kinds", default=[]): [vol.In(["tts", "logs"])],
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_disk_action(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (doctor := _doctor(hass)) is None:
        return _not_loaded(connection, msg)
    try:
        connection.send_result(msg["id"], await doctor.async_disk_action(msg["action"], msg.get("target"), msg["kinds"]))
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
    except Exception as err:  # noqa: BLE001 - the Supervisor or backup manager said no: shown in the panel
        connection.send_error(msg["id"], "failed", str(err)[:200])
