"""The whole disk, not just the database: what it is used for (from the Supervisor on Home Assistant OS), which apps
are big or suddenly grow, the backups, and things in the config folder that are safe to remove.

Home Assistant can't look inside an app: its temporary files are counted under "System" by the Supervisor, and only
a restart of that app clears them. So growth is noticed and named, and the user chooses what to restart."""

from __future__ import annotations

import os
import re
import time
from typing import Any

from homeassistant.core import HomeAssistant

GROW_SYSTEM = 5_000_000_000  # "System" this much bigger than its low point in two weeks: worth a look
GROW_APP = 2_000_000_000  # an app's own folder this much bigger
GROW_DAYS = 14
OLD_MANUAL_DAYS = 30  # a backup made by hand and older than this is never removed by itself
MANY_BACKUPS = 3
OLD_LOG = re.compile(r"^home-assistant\.log\.(\d+|old|fault)$")  # rotated logs - the current one is never touched
MIN_JUNK = 1_000_000


# ---------- what the disk is used for (Supervisor) ----------

def _tree(node: Any) -> dict[str, Any]:
    return {"id": node.id, "bytes": node.used_bytes, "total": node.total_bytes,
            "children": [_tree(c) for c in (node.children or [])]}


async def async_usage(hass: HomeAssistant) -> dict[str, Any] | None:
    """{total, used, parts {system, apps, backup, homeassistant, media, share}, apps [{slug, name, bytes, state}]},
    or None without the Supervisor (Home Assistant Container / Core) - then only the free space is known."""
    try:
        from homeassistant.components.hassio import get_supervisor_client

        tree = _tree(await get_supervisor_client(hass).host.get_disk_usage(max_depth=2))
    except Exception:  # noqa: BLE001 - not Home Assistant OS, or an older Supervisor
        return None
    return parse_usage(tree, _app_info(hass))


def parse_usage(tree: dict[str, Any], info: dict[str, dict[str, str]]) -> dict[str, Any]:
    parts: dict[str, int] = {}
    apps: list[dict[str, Any]] = []
    for child in tree.get("children") or []:
        key = {"addons_data": "apps", "addons_config": "apps", "ssl": "homeassistant"}.get(child["id"], child["id"])
        parts[key] = parts.get(key, 0) + int(child["bytes"] or 0)
        if child["id"] == "addons_data":
            for app in child.get("children") or []:
                slug = app["id"]
                apps.append({"slug": slug, "name": info.get(slug, {}).get("name") or slug, "bytes": int(app["bytes"] or 0),
                             "state": info.get(slug, {}).get("state", "")})
    apps.sort(key=lambda a: -a["bytes"])
    return {"total": tree.get("total"), "used": tree.get("bytes"), "parts": parts, "apps": apps[:8],
            "running": sorted(({"slug": s, "name": i.get("name") or s} for s, i in info.items() if i.get("state") == "started"),
                              key=lambda a: a["name"].lower())}


def _app_info(hass: HomeAssistant) -> dict[str, dict[str, str]]:
    try:
        from homeassistant.components.hassio import get_addons_list

        return {str(a.get("slug", "")): {"name": str(a.get("name", "")), "state": str(a.get("state", ""))}
                for a in get_addons_list(hass) or []}
    except Exception:  # noqa: BLE001
        return {}


def note(days: dict[str, Any], usage: dict[str, Any], today: str) -> dict[str, Any]:
    """Today's sizes kept beside the earlier days' (the last 30), for the growth."""
    days = dict(days)
    days[today] = {"system": usage["parts"].get("system", 0), "apps": {a["slug"]: a["bytes"] for a in usage["apps"]}}
    return dict(sorted(days.items())[-30:])


def growth(days: dict[str, Any], usage: dict[str, Any], today: str) -> list[dict[str, Any]]:
    """What grew a lot compared with its low point in the last two weeks: "System" (often an app's temporary
    files) and an app's own folder. [{kind: system|app, slug, name, bytes, since}]"""
    earlier = [(d, v) for d, v in sorted(days.items()) if d < today][-GROW_DAYS:]
    if not earlier:
        return []
    found = []
    low_day, low = min(((d, v.get("system", 0)) for d, v in earlier), key=lambda x: x[1])
    if usage["parts"].get("system", 0) - low >= GROW_SYSTEM:
        found.append({"kind": "system", "bytes": usage["parts"]["system"] - low, "since": low_day})
    for app in usage["apps"]:
        seen = [(d, v.get("apps", {}).get(app["slug"])) for d, v in earlier]
        seen = [(d, n) for d, n in seen if n is not None]
        if not seen:
            continue
        low_day, low = min(seen, key=lambda x: x[1])
        if app["bytes"] - low >= GROW_APP:
            found.append({"kind": "app", "slug": app["slug"], "name": app["name"], "bytes": app["bytes"] - low, "since": low_day})
    return found


async def async_restart_app(hass: HomeAssistant, slug: str) -> None:
    """A restart builds the app's container again: its temporary files are gone, its own data stays."""
    from homeassistant.components.hassio import get_supervisor_client

    if slug not in _app_info(hass):
        raise ValueError("unknown_app")
    await get_supervisor_client(hass).addons.restart_addon(slug)


# ---------- backups ----------

def _local(agent_id: str) -> bool:
    return agent_id.endswith(".local")


async def async_backups(hass: HomeAssistant) -> dict[str, Any] | None:
    """The backups, how much they take on this disk, whether any are kept somewhere else, and the automatic
    backups' settings. None without Home Assistant's backup integration."""
    if "backup" not in hass.config.components:
        return None
    try:
        from homeassistant.components.backup import async_get_manager

        manager = async_get_manager(hass)
        backups, _errors = await manager.async_get_backups()
        config = manager.config.data
        retention = {"copies": config.retention.copies, "days": config.retention.days}
        targets = list(config.create_backup.agent_ids or [])
        schedule = str(getattr(getattr(config, "schedule", None), "recurrence", "") or "")
    except Exception:  # noqa: BLE001 - the backup manager's API may change
        return None
    items = []
    for b in backups.values():
        agents = getattr(b, "agents", {}) or {}
        size = max((getattr(a, "size", 0) or 0 for a in agents.values()), default=0) or getattr(b, "size", 0) or 0
        items.append({"id": b.backup_id, "name": b.name, "date": str(b.date), "bytes": size,
                      "local": any(_local(a) for a in agents), "outside": any(not _local(a) for a in agents),
                      "automatic": bool(getattr(b, "with_automatic_settings", False))})
    return summarise(items, retention, targets, schedule, time.time())


def _age_days(date: str, now: float) -> float:
    from homeassistant.util import dt as dt_util

    parsed = dt_util.parse_datetime(date)
    return (now - parsed.timestamp()) / 86400 if parsed else 0


def summarise(items: list[dict[str, Any]], retention: dict[str, Any], targets: list[str], schedule: str, now: float) -> dict[str, Any]:
    items = sorted(items, key=lambda b: b["date"], reverse=True)
    local = [b for b in items if b["local"]]
    findings = []
    if items and not any(b["outside"] for b in items) and not any(not _local(t) for t in targets):
        findings.append({"key": "only_here"})  # the disk dies: the backups go with it
    auto_local = [b for b in local if b["automatic"]]
    if not retention.get("copies") and not retention.get("days") and len(auto_local) > MANY_BACKUPS:
        keep = sum(b["bytes"] for b in auto_local[:MANY_BACKUPS])
        findings.append({"key": "keep_all", "n": len(auto_local), "bytes": sum(b["bytes"] for b in auto_local) - keep})
    old = [b for b in local if not b["automatic"] and _age_days(b["date"], now) > OLD_MANUAL_DAYS]
    return {"items": items[:20], "count": len(items), "local_bytes": sum(b["bytes"] for b in local), "retention": retention,
            "schedule": schedule, "findings": findings, "old_manual": [b["id"] for b in old]}


async def async_keep_copies(hass: HomeAssistant, copies: int) -> None:
    """Keep only the newest N automatic backups - Home Assistant's own setting (Settings → Backups)."""
    from homeassistant.components.backup import async_get_manager

    await async_get_manager(hass).config.update(retention={"copies": copies, "days": None})


async def async_delete_backup(hass: HomeAssistant, backup_id: str) -> None:
    from homeassistant.components.backup import async_get_manager

    manager = async_get_manager(hass)
    backups, _errors = await manager.async_get_backups()
    if backup_id not in backups:
        raise ValueError("unknown_backup")
    await manager.async_delete_backup(backup_id)


# ---------- things in the config folder that are safe to remove ----------

def _size(path: str) -> tuple[int, int]:
    total = count = 0
    for root, _dirs, files in os.walk(path, followlinks=False):
        for f in files:
            try:
                total += os.lstat(os.path.join(root, f)).st_size
                count += 1
            except OSError:
                continue
    return total, count


def junk(config_dir: str) -> list[dict[str, Any]]:
    """[{kind: tts|logs|copies, bytes, count, removable}]: spoken messages kept for reuse (made again when needed),
    rotated log files, and old copies (.bak) - those are only shown, the user decides."""
    found = []
    tts = os.path.join(config_dir, "tts")
    if os.path.isdir(tts) and not os.path.islink(tts):
        n, c = _size(tts)
        if n >= MIN_JUNK:
            found.append({"kind": "tts", "bytes": n, "count": c, "removable": True})
    logs = log_bytes = 0
    copies = cn = 0
    try:
        names = os.listdir(config_dir)
    except OSError:
        names = []
    for name in names:
        path = os.path.join(config_dir, name)
        if os.path.islink(path) or not os.path.isfile(path):
            continue
        if OLD_LOG.match(name):
            logs += 1
            log_bytes += os.path.getsize(path)
        elif ".bak" in name or ".before-" in name:
            cn += 1
            copies += os.path.getsize(path)
    if log_bytes >= MIN_JUNK:
        found.append({"kind": "logs", "bytes": log_bytes, "count": logs, "removable": True})
    if copies >= 10 * MIN_JUNK:
        found.append({"kind": "copies", "bytes": copies, "count": cn, "removable": False})
    return found


def remove_old_logs(config_dir: str) -> int:
    """Rotated log files only (home-assistant.log.1, .old, .fault) - never the log Home Assistant writes now."""
    freed = 0
    for name in os.listdir(config_dir):
        path = os.path.join(config_dir, name)
        if OLD_LOG.match(name) and os.path.isfile(path) and not os.path.islink(path):
            freed += os.path.getsize(path)
            os.remove(path)
    return freed


async def async_clear(hass: HomeAssistant, kinds: list[str]) -> int:
    """Bytes freed. Spoken messages go through Home Assistant's own tts.clear_cache, so it forgets them too."""
    before = {j["kind"]: j["bytes"] for j in await hass.async_add_executor_job(junk, hass.config.config_dir)}
    freed = 0
    if "tts" in kinds and hass.services.has_service("tts", "clear_cache"):
        await hass.services.async_call("tts", "clear_cache", {}, blocking=True)
        freed += before.get("tts", 0)
    if "logs" in kinds:
        freed += await hass.async_add_executor_job(remove_old_logs, hass.config.config_dir)
    return freed
