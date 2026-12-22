"""Database Doctor: the analysis for the panel, the fixes and clean-ups, and their undo history."""

from __future__ import annotations

import asyncio
import json
import math
import time
from datetime import timedelta
from typing import Any
from uuid import uuid4

from homeassistant.components import persistent_notification
from homeassistant.components.recorder import get_instance
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_call_later, async_track_time_change, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import analysis, energy, health, rates, usage
from .const import CACHE_SECONDS, DOMAIN, KEEP_DAYS

DEFAULT_SETTINGS: dict[str, Any] = {
    "overrides": {},  # device id -> its own level, or "never"
    "auto_new": True,  # new devices get the chosen levels
    "retention": {},  # group -> days of detail to keep (graphs and hourly statistics stay)
    "exclude": [],  # entities the user wants to stop saving: shown as the lines for configuration.yaml
    "protect": [],  # entities never suggested for clean-up, trimming or saving less often ("Never touch")
    "keep": {},  # entity -> days of history it keeps, every night (from "Keep it like this" after a clean-up)
    "notify_energy": True,  # a notification when new wrong numbers turn up in Energy
    "weekly_report": False,  # a short report on Mondays
    "notify_disk": True,  # a notification when the disk outside the database suddenly fills (disk.py)
}
# Unused entities that write at least this many rows a day are worth trimming.
BUSY_PER_DAY = 500
# How many days of history a trimmed entity keeps.
TRIM_KEEP_DAYS = 3


class Doctor:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.history")
        self.history: list[dict[str, Any]] = []
        self.sizes: dict[str, int] = {}  # date -> database size, for the growth over days
        self.disk_days: dict[str, Any] = {}  # date -> {"system", "apps"}: the disk outside the database (disk.py)
        self._disk: tuple[float, dict[str, Any]] | None = None
        self.samples: list[list[float]] = []  # [time, size] every hour for the last week, so the graph starts at once
        self.seen: list[str] = []  # energy issues the user has already been told about
        self.levels: dict[str, str] = {}  # the levels the user chose per group; new devices get them too
        self.settings: dict[str, Any] = dict(DEFAULT_SETTINGS)
        self._all: dict[str, dict[str, Any]] = {}
        self._uses: dict[str, list] = {}  # every entity's uses, also ones the recorder leaves out (rates.py)
        self._per_row = 300.0
        self._cache: tuple[float, dict[str, Any]] | None = None
        self._lock = asyncio.Lock()
        self._unsubs: list[CALLBACK_TYPE] = []
        from .rescue import Rescue

        self.rescue = Rescue(hass)  # history brought back from another database (rescue.py)

    async def async_load(self) -> None:
        data = await self.store.async_load() or {}
        if not data:
            # Was called Energy Doctor before 0.7: bring the settings and history along.
            data = await Store(self.hass, 1, "energy_doctor.history").async_load() or {}
        cutoff = time.time() - KEEP_DAYS * 86400
        self.history = [h for h in data.get("history", []) if h["at"] >= cutoff]
        self.sizes = data.get("sizes", {})
        self.samples = data.get("samples", [])
        self.disk_days = data.get("disk_days", {})
        # The last picture, so the panel opens at once (also after a restart) and refreshes behind it.
        if cached := data.get("overview"):
            self._cache = (cached.get("at", 0), cached)
            self._all = {e["entity_id"]: e for e in cached.get("entities", [])}
        self.seen = data.get("seen", [])
        self.levels = data.get("levels", {})
        self.settings = DEFAULT_SETTINGS | data.get("settings", {})
        self._unsubs = [
            async_track_time_change(self.hass, self._async_nightly, hour=3, minute=30, second=0),
            async_track_time_change(self.hass, self._async_weekly, hour=9, minute=0, second=0),
            self.hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, self._device_added),
            async_track_time_interval(self.hass, self._async_note_size, timedelta(hours=1)),
            async_track_time_interval(self.hass, self._async_watch, timedelta(hours=12)),
        ]
        self.hass.async_create_task(self._async_note_size())

    def async_stop(self) -> None:
        for unsub in getattr(self, "_unsubs", []):
            unsub()

    def _save(self) -> None:
        self.store.async_delay_save(lambda: {
                "history": self.history, "sizes": self.sizes, "samples": self.samples, "seen": self.seen[-500:],
                "levels": self.levels, "settings": self.settings, "disk_days": self.disk_days, "overview": self._cache[1] if self._cache else None,
            }, 1)

    @callback
    def _device_added(self, event: Event) -> None:
        """A new Zigbee2MQTT device gets the levels the user chose, once it has told what it is (after 5 minutes)."""
        if event.data.get("action") != "create" or not self.levels or not self.settings["auto_new"]:
            return
        device = dr.async_get(self.hass).async_get(event.data["device_id"])
        if device is None or rates.ieee(device) is None:
            return

        async def _later(_now: Any) -> None:
            await self.async_set_rates(dict(self.levels), only=device.id, remember=False)

        self._unsubs.append(async_call_later(self.hass, 300, _later))

    def _da(self) -> bool:
        return self.hass.config.language.startswith(("da", "nb", "nn", "no"))

    def _fr(self) -> bool:
        return self.hass.config.language.startswith("fr")

    async def _async_nightly(self, _now: Any = None) -> None:
        """Keep only N days of detail for the groups and entities the user chose. Graphs and hourly statistics stay,
        and an entity whose history has come into use since (a graph, Energy, a helper, "Never touch") is skipped."""
        rules = {g: int(d) for g, d in self.settings["retention"].items() if d}
        keep = {e: int(d) for e, d in (self.settings.get("keep") or {}).items() if d}
        if not rules and not keep:
            return
        overview = await self.async_overview(fresh=True)
        by_days: dict[int, list[str]] = {}
        for entity_id, days in keep.items():
            e = self._all.get(entity_id)
            if e and not e.get("history_used") and not e.get("protected"):
                by_days.setdefault(days, []).append(entity_id)
        for days, ids in by_days.items():
            await self.hass.services.async_call(
                "recorder", "purge_entities", {"entity_id": ids, "keep_days": days}, blocking=True
            )
        for group, days in rules.items():
            ids = [
                e["entity_id"] for e in self._all.values()
                if e["group"] == group and not e["deleted"] and not e.get("history_used") and not e.get("protected")
            ]
            if ids:
                await self.hass.services.async_call(
                    "recorder", "purge_entities", {"entity_id": ids, "keep_days": days}, blocking=True
                )
        self._cache = None
        del overview

    async def _async_weekly(self, now: Any) -> None:
        """Mondays at 9: a short report of the week."""
        if not self.settings["weekly_report"] or now.weekday() != 0:
            return
        overview = await self.async_overview(fresh=True)
        days = sorted(self.sizes.items())
        week = days[-1][1] - days[-8][1] if len(days) >= 8 else None
        mb = lambda n: f"{round(n / 1e6)} MB"  # noqa: E731
        issues = len(overview["energy_issues"])
        if self._da():
            text = (f"Databasen fylder {mb(overview['size'] or 0)}"
                    + (f" og voksede {mb(week)} denne uge" if week is not None else "") + ". "
                    + (f"{issues} forkerte tal i Energi. " if issues else "Ingen fejl i Energi. ")
                    + (f"Du kan spare {mb(overview['suggestion']['bytes'])}. " if overview["suggestion"]["bytes"] else "")
                    + "[Åbn Database-doktor](/database-doctor)")
        elif self._fr():
            text = (f"La base de données fait {mb(overview['size'] or 0)}"
                    + (f" et a grossi de {mb(week)} cette semaine" if week is not None else "") + ". "
                    + (f"{issues} valeurs fausses dans Énergie. " if issues else "Aucune valeur fausse dans Énergie. ")
                    + (f"Vous pouvez gagner {mb(overview['suggestion']['bytes'])}. " if overview["suggestion"]["bytes"] else "")
                    + "[Ouvrir Database Doctor](/database-doctor)")
        else:
            text = (f"The database is {mb(overview['size'] or 0)}"
                    + (f" and grew {mb(week)} this week" if week is not None else "") + ". "
                    + (f"{issues} wrong numbers in Energy. " if issues else "No wrong numbers in Energy. ")
                    + (f"You can save {mb(overview['suggestion']['bytes'])}. " if overview["suggestion"]["bytes"] else "")
                    + "[Open Database Doctor](/database-doctor)")
        persistent_notification.async_create(
            self.hass, text, title="Database-doktor" if self._da() else "Database Doctor", notification_id=f"{DOMAIN}_weekly"
        )

    async def _async_watch(self, _now: Any = None) -> None:
        """Twice a day: tell the user about new wrong numbers in Energy (once per issue), and a disk that fills."""
        if self.settings.get("notify_disk", True):
            try:
                await self._async_watch_disk()
            except Exception:  # noqa: BLE001 - a check, never in the way of the Energy watch
                pass
        if not self.settings["notify_energy"]:
            return
        overview = await self.async_overview(fresh=True)
        new = [i for i in overview["energy_issues"] if i["id"] not in self.seen]
        if not new:
            return
        self.seen += [i["id"] for i in new]
        self._save()
        da = self.hass.config.language.startswith(("da", "nb", "nn", "no"))
        names = ", ".join(sorted({i["name"] for i in new})[:3])
        persistent_notification.async_create(
            self.hass,
            (f"{len(new)} forkerte tal i Energi ({names}). [Åbn Database-doktor](/database-doctor) for at rette dem."
             if da else f"{len(new)} valeurs fausses dans Énergie ({names}). [Ouvrir Database Doctor](/database-doctor) pour les corriger."
             if self._fr() else f"{len(new)} wrong numbers in Energy ({names}). [Open Database Doctor](/database-doctor) to fix them."),
            title="Database-doktor" if da else "Database Doctor",
            notification_id=f"{DOMAIN}_energy",
        )

    async def _async_watch_disk(self) -> None:
        """Something outside the database grew by gigabytes: said once per thing and week."""
        found = (await self.async_disk(fresh=True)).get("growth") or []
        week = time.strftime("%G-%V")
        new = [g for g in found if f"disk:{g['kind']}:{g.get('slug', '')}:{week}" not in self.seen]
        if not new:
            return
        self.seen += [f"disk:{g['kind']}:{g.get('slug', '')}:{week}" for g in new]
        self._save()
        g = max(new, key=lambda x: x["bytes"])
        gb = f"{g['bytes'] / 1e9:.1f}".replace(".", "," if not self._en() else ".")
        what = g.get("name") or "System"
        persistent_notification.async_create(
            self.hass,
            (f"{what} fylder {gb} GB mere end for nylig. [Åbn Database-doktor](/database-doctor) og se fanen Disk."
             if self._da() else f"{what} prend {gb} Go de plus que récemment. [Ouvrir Database Doctor](/database-doctor), onglet Disque."
             if self._fr() else f"{what} takes {gb} GB more than lately. [Open Database Doctor](/database-doctor) and look at the Disk tab."),
            title="Database-doktor" if self._da() else "Database Doctor",
            notification_id=f"{DOMAIN}_disk",
        )

    async def async_disk(self, fresh: bool = False) -> dict[str, Any]:
        """The Disk tab: the whole disk (Supervisor), what grew, the backups and junk in the config folder.
        The Supervisor counts every folder for it, so it is asked at most every 10 minutes."""
        from . import disk

        if not fresh and self._disk and time.time() - self._disk[0] < 600:
            return self._disk[1]
        usage = await disk.async_usage(self.hass)
        today = time.strftime("%Y-%m-%d")
        found: list[dict[str, Any]] = []
        if usage:
            found = disk.growth(self.disk_days, usage, today)
            self.disk_days = disk.note(self.disk_days, usage, today)
            self._save()
        import shutil

        free = await self.hass.async_add_executor_job(shutil.disk_usage, self.hass.config.config_dir)
        result = {
            "usage": usage, "growth": found, "free": free.free, "total": free.total,
            "database": (self._cache[1].get("size") if self._cache else None),
            "backups": await disk.async_backups(self.hass),
            "junk": await self.hass.async_add_executor_job(disk.junk, self.hass.config.config_dir),
            "at": time.time(),
        }
        self._disk = (time.time(), result)
        return result

    async def async_disk_action(self, action: str, target: str | None = None, kinds: list[str] | None = None) -> dict[str, Any]:
        from . import disk

        out: dict[str, Any] = {}
        if action == "restart_app" and target:
            await disk.async_restart_app(self.hass, target)
        elif action == "clear":
            out["freed"] = await disk.async_clear(self.hass, kinds or [])
        elif action == "keep_copies":
            await disk.async_keep_copies(self.hass, int(target or disk.MANY_BACKUPS))
        elif action == "delete_backup" and target:
            await disk.async_delete_backup(self.hass, target)
        else:
            raise ValueError("unknown_action")
        self.history.append({"id": uuid4().hex, "kind": "disk", "action": action, "at": time.time(), **out})
        self._save()
        self._disk = None
        return out

    def _en(self) -> bool:
        return not (self._da() or self._fr())

    def _cleaning(self, now: float) -> bool:
        """A clean-up or its repack under way: the file is in flux then (a repack writes a whole new copy beside it)."""
        return any(r.get("kind") == "cleanup" and not r.get("undone") and (
            not r.get("finished") or (r.get("repack_started") and not r.get("repacked") and now - r["repack_started"] < 7200))
            for r in self.history)

    def _last_cleanup(self) -> float | None:
        return max((r["at"] for r in self.history if r.get("kind") == "cleanup" and not r.get("undone") and r.get("at")),
                   default=None)

    async def _async_note_size(self, _now: Any = None) -> None:
        size = await get_instance(self.hass).async_add_executor_job(analysis.db_size, self.hass)
        now = time.time()
        if size and self._cleaning(now):
            return  # #185: read mid-repack it said 14.1 GB for a 2.6 GB database - and the growth line believed it
        if size and len(self.samples) >= 3 and size > 2 * sorted(s[1] for s in self.samples[-6:])[len(self.samples[-6:]) // 2]:
            return  # twice the usual size from one hour to the next: a passing reading, not growth
        if size:
            self.sizes[time.strftime("%Y-%m-%d")] = size
            self.sizes = dict(sorted(self.sizes.items())[-60:])
            self.samples = [s for s in self.samples if s[0] > now - 7 * 86400] + [[now, size]]
            self._save()

    def growth(self) -> float | None:
        """Bytes a day over the last week; the first days from the hourly samples (provisional). Only since the last
        clean-up: the drop it made isn't growth, and what was measured before it says nothing about the database now."""
        since = self._last_cleanup()
        days = sorted(self.sizes.items())
        samples = self.samples
        if since is not None:
            cut = time.strftime("%Y-%m-%d", time.localtime(since))
            days = [d for d in days if d[0] > cut]
            samples = [x for x in samples if x[0] > since]
        if samples:
            # A reading taken mid-repack before this was fixed (#185): far above the rest - left out.
            mid = sorted(x[1] for x in samples)[len(samples) // 2]
            samples = [x for x in samples if x[1] <= 2 * mid]
        if len(days) < 2:
            if len(samples) >= 2 and (span := samples[-1][0] - samples[0][0]) >= 3600:
                return (samples[-1][1] - samples[0][1]) / (span / 86400)
            return None
        (first_day, first), (last_day, last) = days[max(0, len(days) - 8)], days[-1]
        span = (time.mktime(time.strptime(last_day, "%Y-%m-%d")) - time.mktime(time.strptime(first_day, "%Y-%m-%d")))
        return (last - first) / (span / 86400) if span > 0 else None

    # ---------- the picture ----------

    async def async_overview(self, fresh: bool = False, allow_stale: bool = False) -> dict[str, Any]:
        """The analysis. allow_stale: an older picture at once (marked "stale"); the panel then asks for a fresh one."""
        if not fresh and allow_stale and self._cache and not self._lock.locked():
            return self._cache[1] | {"stale": time.time() - self._cache[0] >= CACHE_SECONDS}
        async with self._lock:
            if not fresh and self._cache and time.time() - self._cache[0] < CACHE_SECONDS:
                return self._cache[1]
            result = await analysis.async_analyse(self.hass)
            uses, seen = await usage.async_uses(self.hass)
            self._uses = uses
            protect = set(self.settings.get("protect") or [])
            for entity in result["entities"]:
                entity["used_in"] = uses.get(entity["entity_id"], [])
                # Its history is needed (a graph, Energy, a statistics helper, code that reads it) - or kept by the user.
                entity["history_used"] = any(u.get("history") for u in entity["used_in"])
                # how far back that history is read (the longest graph); None when something reads all of it
                reads = [u for u in entity["used_in"] if u.get("history")]
                entity["history_days"] = None if any(u.get("days") is None for u in reads) else max((u["days"] for u in reads), default=0)
                entity["protected"] = entity["entity_id"] in protect
                entity["keep_days"] = (self.settings.get("keep") or {}).get(entity["entity_id"])
            result["usage"] = seen
            self._all = {e["entity_id"]: e for e in result["entities"]}
            self._per_row = (result["size"] / result["rows"]) if result["size"] and result["rows"] else 300.0
            stats, costs = await energy.async_energy_statistics(self.hass)
            fixed = {i["id"] for h in self.history if h["kind"] == "energy" and not h["undone"] for i in h["issues"]}
            issues = [i for i in await energy.async_find_issues(self.hass, set(stats)) if i["id"] not in fixed]
            for issue in issues:
                state = self.hass.states.get(issue["statistic_id"])
                issue["name"] = (state and state.name) or issue["statistic_id"]
                issue["source"] = stats.get(issue["statistic_id"])
                issue["cost_of"] = costs.get(issue["statistic_id"])
            await energy.async_add_causes(self.hass, issues)
            result["energy_issues"] = issues
            result["growth"] = self.growth()
            result["sizes"] = sorted(self.sizes.items())
            result["samples"] = self.samples
            # Less than two days measured: the forecast is only a first guess.
            result["provisional"] = len(self.sizes) < 3
            result["health"] = await health.async_health(self.hass, result["size"])
            result["cleaning"] = self._cleaning(self._all)
            result["suggestion"] = self._suggestion(result, set((result["cleaning"] or {}).get("targets", [])))
            result["recommend"] = self._recommend(result, set((result["cleaning"] or {}).get("targets", [])) | set(result["suggestion"]["trim"]))
            result["backup_parts"] = await self._async_backup_parts()
            result["entities"] = result["entities"][:200]
            result["at"] = time.time()
            self._cache = (time.time(), result)
            self._save()
            return result

    async def _async_backup_parts(self) -> list[dict[str, Any]]:
        """What makes the backup big (backupsize.py) - counted at most twice a day, it walks the whole folder."""
        from . import backupsize

        if time.time() - getattr(self, "_parts_at", 0) > 12 * 3600:
            self._parts = await self.hass.async_add_executor_job(backupsize.breakdown, self.hass.config.config_dir)
            self._parts_at = time.time()
        return getattr(self, "_parts", [])

    def _recommend(self, result: dict[str, Any], busy: set[str] = frozenset()) -> list[dict[str, Any]]:
        """Advice the one-tap clean-up doesn't give, biggest saving first:
        - keep: a busy entity whose history only graphs read - keep as many days as the longest graph shows (+2);
        - unprotect: "Never touch" on an entity whose history nothing reads (set for something that is gone);
        - keep_all: the recorder keeps more days than anything reads - fewer days for everything (a YAML line)."""
        per_row = (result["size"] / result["rows"]) if result["size"] and result["rows"] else 300
        try:
            kd = int(get_instance(self.hass).keep_days)
        except Exception:  # noqa: BLE001
            kd = 10
        out: list[dict[str, Any]] = []
        need_all: int | None = 0
        for e in result["entities"]:
            if e["deleted"] or e["entity_id"] in busy or e.get("keep_days"):
                continue
            kept = lambda days: e["per_day"] * days * per_row  # noqa: E731 - what stays after keeping that many days
            if e["protected"] and not e["history_used"] and e["bytes"] > kept(TRIM_KEEP_DAYS) + 20_000_000:
                out.append({"kind": "unprotect", "entity_id": e["entity_id"], "name": e["name"],
                            "bytes": round(e["bytes"] - kept(TRIM_KEEP_DAYS)), "days": TRIM_KEEP_DAYS})
                continue
            if e["history_used"]:
                graphs_only = all(u["kind"] in ("graph", "energy") for u in e["used_in"] if u.get("history"))
                days = e.get("history_days")
                if need_all is not None:
                    # Energy reads the hourly statistics: it never needs the detailed history
                    own = [u.get("days") for u in e["used_in"] if u.get("history") and u["kind"] != "energy"]
                    need_all = None if any(d is None for d in own) else max([need_all, *own])
                if (graphs_only and days is not None and not e["protected"] and e["per_day"] >= BUSY_PER_DAY
                        and not any(u["kind"] == "energy" for u in e["used_in"])):
                    keep = max(days + 2, TRIM_KEEP_DAYS)
                    if keep < kd and e["bytes"] - kept(keep) > 20_000_000:
                        out.append({"kind": "keep", "entity_id": e["entity_id"], "name": e["name"], "days": keep,
                                    "bytes": round(e["bytes"] - kept(keep)),
                                    "why": sorted({u["name"] for u in e["used_in"] if u["kind"] == "graph"})[:3]})
        if need_all is not None:
            new = max(need_all + 2, 10)
            if new < kd:
                rest = sum(e["bytes"] for e in result["entities"] if not e.get("keep_days") and not e["deleted"])
                saved = round(rest * (1 - new / kd))
                if saved > 100_000_000:
                    out.append({"kind": "keep_all", "days": new, "from": kd, "bytes": saved,
                                "yaml": f"recorder:\n  purge_keep_days: {new}"})
        out.sort(key=lambda x: -x["bytes"])
        return out[:6]

    def _suggestion(self, result: dict[str, Any], busy: set[str] = frozenset()) -> dict[str, Any]:
        """The one-tap clean-up: data of deleted entities, and old history of busy entities nothing uses."""
        per_row = (result["size"] / result["rows"]) if result["size"] and result["rows"] else 300
        deleted, trim, saved, items = [], [], 0, []

        def item(e: dict[str, Any], kind: str, bytes_: int) -> dict[str, Any]:
            # What it is used for, so the user sees why it is safe: only values now, or nothing at all.
            uses = [{"kind": u["kind"], "name": u["name"]} for u in e["used_in"]][:3]
            return {"entity_id": e["entity_id"], "name": e["name"], "bytes": bytes_, "kind": kind, "uses": uses}

        for e in result["entities"]:
            if e["entity_id"] in busy or e.get("keep_days"):
                continue  # being cleaned right now, or kept short every night already
            if e["deleted"] and (e["used_in"] or e["protected"]):
                continue  # gone, but still read (an old meter in Energy, a paused AppDaemon app's sensor): kept
            if e["deleted"]:
                deleted.append(e["entity_id"])
                saved += e["bytes"]
                items.append(item(e, "deleted", e["bytes"]))
            elif not e["history_used"] and not e["protected"] and e["per_day"] >= BUSY_PER_DAY:
                # Automations and templates only need the value now, so old history of a busy entity can go.
                keep = e["per_day"] * TRIM_KEEP_DAYS * per_row
                if e["bytes"] > keep:
                    trim.append(e["entity_id"])
                    saved += round(e["bytes"] - keep)
                    items.append(item(e, "trim", round(e["bytes"] - keep)))
        items.sort(key=lambda i: i["bytes"], reverse=True)
        return {"deleted": deleted, "trim": trim, "keep_days": TRIM_KEEP_DAYS, "bytes": saved, "items": items}

    # ---------- settings ----------

    def get_settings(self) -> dict[str, Any]:
        return dict(self.settings)

    def set_settings(self, changes: dict[str, Any]) -> dict[str, Any]:
        for key, value in changes.items():
            if key == "keep" and isinstance(value, dict):
                value = {e: d for e, d in value.items() if d}  # None takes an entity out of the rule
            if key in DEFAULT_SETTINGS:
                self.settings[key] = value
        self._save()
        self._cache = None
        return dict(self.settings)

    # ---------- statistics warnings and use that Energy doesn't account for ----------

    async def async_energy_extra(self) -> dict[str, Any]:
        stats, _costs = await energy.async_energy_statistics(self.hass)
        validation = await energy.async_validation(self.hass)
        for issue in validation:
            issue["in_energy"] = issue["statistic_id"] in stats  # never offered for deletion
        return {
            "validation": validation,
            "unaccounted": await energy.async_unaccounted(self.hass),
        }

    async def async_fix_validation(self, issue_ids: list[str]) -> dict[str, Any]:
        # Never a statistic the Energy dashboard refers to (energy, cost, power, battery level); can't its settings be
        # read, nothing is cleared
        protected = await energy.async_protected_statistics(self.hass)
        issues = [
            i for i in await energy.async_validation(self.hass)
            if i["id"] in set(issue_ids)
            and not (i["fix"] == "clear" and (protected is None or i["statistic_id"] in protected))
        ]
        done = [i for i in issues if await energy.async_fix_validation(self.hass, i)]
        if done:
            # Remembered (without names) so a later question "where did my history go?" can be answered.
            self.history.append({"id": uuid4().hex, "at": time.time(), "kind": "stats", "fixed": len(done),
                                 "fixes": {f: sum(1 for i in done if i["fix"] == f) for f in {i["fix"] for i in done}},
                                 "types": sorted({i["type"] for i in done}), "undone": False})
            self._save()
        self._cache = None
        return {"fixed": len(done)}

    async def async_add_to_energy(self, statistic_ids: list[str]) -> dict[str, Any]:
        added = await energy.async_add_to_energy(self.hass, statistic_ids)
        record = {"id": uuid4().hex, "at": time.time(), "kind": "energy_devices", "added": added, "undone": False}
        if added:
            self.history.append(record)
            self._save()
        return {"id": record["id"], "added": len(added)}

    # ---------- stop saving ----------

    async def async_stop_saving(self, entity_ids: list[str]) -> dict[str, Any]:
        """Zigbee2MQTT values stop at their source with one tap; the rest goes on the list for configuration.yaml."""
        changes = await rates.async_filter(self.hass, entity_ids) if "mqtt" in self.hass.config.components else []
        stopped = {
            e for e in entity_ids
            if (entry := er.async_get(self.hass).async_get(e)) and rates.z2m_attribute(entry)
            and any(c["ieee"] in (entry.unique_id or "") for c in changes)
        }
        rest = [e for e in entity_ids if e not in stopped]
        if rest:
            self.settings["exclude"] = sorted(set(self.settings["exclude"]) | set(rest))
        record = {"id": uuid4().hex, "at": time.time(), "kind": "filter", "changes": changes,
                  "entities": sorted(stopped), "undone": False}
        if changes:
            self.history.append(record)
        self._save()
        self._cache = None
        return {"id": record["id"], "stopped": len(stopped), "listed": len(rest), "undoable": bool(changes)}

    # ---------- AI ----------

    async def async_explain(self, ai_entity: str, language: str) -> str:
        """A short explanation in plain words of what fills the database and what to do, by the user's AI."""
        overview = await self.async_overview()
        top = [
            {"name": e["name"], "mb": round(e["bytes"] / 1e6), "per_day": e["per_day"], "group": e["group"],
             "used": [u["kind"] for u in e["used_in"]][:4], "deleted": e["deleted"]}
            for e in overview["entities"][:15]
        ]
        facts = {
            "size_mb": round((overview["size"] or 0) / 1e6), "growth_mb_day": round((overview["growth"] or 0) / 1e6, 1),
            "free_gb": round(overview["free"] / 1e9, 1) if overview["free"] is not None else None, "groups_mb": {k: round(v / 1e6) for k, v in overview["groups"].items()},
            "top": top, "energy_issues": len(overview["energy_issues"]),
            "suggestion_mb": round(overview["suggestion"]["bytes"] / 1e6),
        }
        lang = "Danish" if language.startswith(("da", "nb", "nn", "no")) else "French" if language.startswith("fr") else "English"
        result = await self.hass.services.async_call(
            "ai_task", "generate_data",
            {
                "entity_id": ai_entity, "task_name": "Database Doctor",
                "instructions": (
                    f"You help a Home Assistant user understand their recorder database. Answer in {lang}, in at most "
                    "6 short sentences, plain words, no tables, no markdown headings. Say what takes up the most and why "
                    "(how often it saves), whether it is used, and the one or two things worth doing. Never suggest "
                    "removing data that is used (\"used\" not empty). Facts (JSON): " + json.dumps(facts)
                ),
            },
            blocking=True, return_response=True,
        )
        return str((result or {}).get("data") or "").strip()

    # ---------- how often devices save ----------

    async def async_rates(self) -> dict[str, Any]:
        await self.async_overview()
        plan = await rates.async_plan(self.hass, self._all, self._per_row, self.settings["overrides"], self._uses)
        plan.pop("_signals", None)
        plan["profiles"] = rates.PROFILES
        plan["chosen"] = self.levels
        return plan

    async def async_set_rates(
        self, levels: dict[str, str], only: str | None = None, remember: bool = True
    ) -> dict[str, Any]:
        """Set groups to levels (or a profile's levels). only: one device (a new one)."""
        await self.async_overview()
        plan = await rates.async_plan(self.hass, self._all, self._per_row, self.settings["overrides"], self._uses)
        if only:
            for group in plan["groups"]:
                group["devices"] = [d for d in group["devices"] if d["id"] == only]
            plan["_signals"] = []
        done = await rates.async_apply(self.hass, plan, levels)
        if remember:
            self.levels = {k: v for k, v in levels.items() if v in (*rates.THROTTLE, "on", "off")}
        record = {"id": uuid4().hex, "at": time.time(), "kind": "rates", "done": done, "undone": False}
        if done["throttles"] or done["disabled"] or done["enabled"]:
            self.history.append(record)
        self._save()
        self._cache = None
        return {"id": record["id"], "devices": len(done["throttles"]), "signals": len(done["disabled"]) + len(done["enabled"])}

    # ---------- energy fixes ----------

    async def async_fix_energy(self, issue_ids: list[str]) -> dict[str, Any]:
        overview = await self.async_overview()
        picked = set(issue_ids)
        chosen = [i for i in overview["energy_issues"] if i["id"] in picked]
        # The price of the same hour follows the energy: fixing a meter's spike fixes its cost too.
        hours = {(i["statistic_id"], i["start"]) for i in chosen}
        issues = chosen + [
            i for i in overview["energy_issues"]
            if i["id"] not in picked and i.get("cost_of") and (i["cost_of"], i["start"]) in hours
        ]
        # Newest hour first: each fix changes the sums after it, never the ones before.
        for issue in sorted(issues, key=lambda i: i["start"], reverse=True):
            await energy.async_fix(self.hass, issue)
        record = {"id": uuid4().hex, "at": time.time(), "kind": "energy", "issues": issues, "undone": False}
        self.history.append(record)
        self._save()
        self._cache = None
        return {"id": record["id"], "fixed": len(issues)}

    # ---------- clean-up ----------

    def backup_has_database(self) -> bool:
        return _backup_has_database(self.hass)

    async def async_backup(self) -> bool:
        """Home Assistant's own backup, with the user's settings. Takes minutes on a big installation."""
        if not self.hass.services.has_service("backup", "create_automatic"):
            return False
        return await _made_backup(self.hass)

    async def async_cleanup(
        self, deleted: list[str], trim: list[str], keep_days: int, backup: bool = False, repack: bool = True,
        keep_rule: bool = True,
    ) -> dict[str, Any]:
        """Remove history through the recorder's own purge. This can't be undone, so a backup can be made first."""
        hass = self.hass
        backed_up = False
        if backup and hass.services.has_service("backup", "create_automatic"):
            # Home Assistant's own backup, with the user's backup settings (where and what to keep) - only when those
            # settings include the database: a backup without it can't bring removed history back.
            if not _backup_has_database(hass):
                return {"error": "backup_without_database"}
            if not await _made_backup(hass):
                return {"error": "no_backup"}  # the call returned, but no backup with the database was saved
            backed_up = True
        elif backup:
            return {"error": "no_backup"}  # a backup was asked for and can't be made: nothing is removed
        # Checked again here, after the backup and right before anything is removed: what came back since the list was
        # shown, what is used now, what the user marked "Never touch" - those are left alone.
        deleted, trim, refused = await self._still_safe(deleted, trim)
        # Rows to go, so the panel can show how far the recorder has come (a big database takes an hour or more).
        rows_before = sum(self._all.get(e, {}).get("rows", 0) for e in deleted + trim)
        rows_after = sum(self._all.get(e, {}).get("per_day", 0) * keep_days for e in trim)
        record = {
            "id": uuid4().hex, "at": time.time(), "kind": "cleanup",
            "size_before": (self._cache[1]["size"] if self._cache else None),
            "deleted": deleted, "trim": trim, "keep_days": keep_days, "undone": False,
            "rows_before": rows_before, "rows_after": rows_after, "finished": not rows_before,
            # Make the file smaller once the rows are gone, so the user sees the space come back.
            "repack": repack, "per_row": self._per_row,
        }
        await self._async_purge(record)
        if keep_rule and trim:
            # "Keep it like this": the same entities keep the same days from now on, every night.
            self.settings["keep"] = dict(self.settings.get("keep") or {}) | {e: keep_days for e in trim}
        if deleted:
            # Long-term statistics of entities that are gone (only the recorder's own, never imported ones).
            gone = [s for s in deleted if ":" not in s]
            # Never a statistic the Energy dashboard refers to (energy, cost, power, battery level) - years of a
            # replaced meter's use stay. Can't its settings be read: no statistics are removed at all.
            protected = await energy.async_protected_statistics(hass)
            gone = [s for s in gone if protected is not None and s not in protected]
            if gone:
                get_instance(hass).async_clear_statistics(gone)
        self.history.append(record)
        self._save()
        self._cache = None
        return {"id": record["id"], "deleted": len(deleted), "trimmed": len(trim), "backup": backed_up, "refused": refused}

    async def _still_safe(self, deleted: list[str], trim: list[str]) -> tuple[list[str], list[str], list[str]]:
        """Of the entities to clean up, those still safe now: a gone one still gone and used nowhere, a busy one whose
        history nothing reads; never one marked "Never touch". The rest is returned as refused."""
        uses, _seen = await usage.async_uses(self.hass)
        self._uses = uses
        reg = er.async_get(self.hass)
        protect = set(self.settings.get("protect") or [])
        ok_del, ok_trim, refused = [], [], []
        for e in deleted:
            back = self.hass.states.get(e) is not None or reg.async_get(e) is not None
            (refused if back or uses.get(e) or e in protect else ok_del).append(e)
        for e in trim:
            reads = any(u.get("history") for u in uses.get(e, []))
            (refused if reads or e in protect else ok_trim).append(e)
        return ok_del, ok_trim, refused

    async def _async_purge(self, record: dict[str, Any]) -> None:
        """Queue the recorder's own purge. It works in batches in the background; a restart stops it, so an
        unfinished clean-up is queued again at start (purging is safe to repeat)."""
        hass = self.hass
        if record["deleted"]:
            await hass.services.async_call(
                "recorder", "purge_entities", {"entity_id": record["deleted"], "keep_days": 0}, blocking=True
            )
        if record["trim"]:
            await hass.services.async_call(
                "recorder", "purge_entities",
                {"entity_id": record["trim"], "keep_days": record["keep_days"]}, blocking=True,
            )

    async def _async_repack(self, record: dict[str, Any], manual: bool = False) -> None:
        """The recorder's own repack (VACUUM for SQLite, OPTIMIZE TABLE for MariaDB/MySQL), once, after a clean-up.

        manual: the user pressed "Make the file smaller". Only SQLite is repacked by itself: on MariaDB and
        PostgreSQL the repack locks the tables for a long time and needs free space as big as them, on a disk that
        may be another server's - so there the user starts it when it suits."""
        if record.get("repacked") is not None:
            return
        instance = get_instance(self.hass)
        if not manual and not instance.db_url.startswith(analysis.SQLITE):
            record["repacked"] = False
            record["repack_skipped"] = "engine"
            self._save()
            return
        size = await instance.async_add_executor_job(analysis.db_size, self.hass)
        free = self._cache[1].get("free") if self._cache else None
        if instance.db_url.startswith(analysis.SQLITE) and size and free is not None and free < size * 1.1:
            record["repacked"] = False
            record["repack_skipped"] = "disk"  # SQLite needs as much free space as the database to repack
            self._save()
            return
        record["repacked"] = False
        record["size_before_repack"] = size
        self._save()
        await self.hass.services.async_call(
            "recorder", "purge", {"keep_days": instance.keep_days, "repack": True, "apply_filter": False}, blocking=True
        )
        record["repack_started"] = time.time()
        self._save()

    async def async_resume_cleanups(self) -> None:
        """At start: queue unfinished clean-ups of the last day again - each entity checked again first (one that
        came back, or is used now, since the restart isn't purged)."""
        for record in self.history:
            if record["kind"] == "cleanup" and not record.get("finished") and time.time() - record["at"] < 86400:
                deleted, trim, refused = await self._still_safe(record["deleted"], record["trim"])
                if refused:  # left out of this clean-up for good (its progress no longer waits for them either)
                    record["refused"] = sorted(set(record.get("refused") or []) | set(refused))
                    record["deleted"], record["trim"] = deleted, trim
                    record.pop("rows_before", None)  # counted again from the rows its targets have now
                    record.pop("rows_after", None)
                    self._save()
                # "Keep the last N days" counts from when the clean-up was started, not from now: the days since
                # are added, so nothing newer than what was shown goes
                since = max(0, math.ceil((time.time() - record["at"]) / 86400))
                await self._async_purge({**record, "keep_days": record["keep_days"] + since})

    def _cleaning(self, entities: dict[str, dict[str, Any]]) -> dict[str, Any] | None:
        """How far the newest unfinished clean-up has come, from the rows its entities still have."""
        open_ = [r for r in self.history if r["kind"] == "cleanup" and not r.get("finished") and time.time() - r["at"] < 2 * 86400]
        if not open_:
            return None
        for record in open_:
            if "rows_before" not in record:
                # A clean-up from before 0.4.3: count from now on.
                targets = record["deleted"] + record["trim"]
                record["rows_before"] = sum(entities.get(e, {}).get("rows", 0) for e in targets)
                record["rows_after"] = sum(entities.get(e, {}).get("per_day", 0) * record["keep_days"] for e in record["trim"])
                self._save()
        open_ = [r for r in open_ if r["rows_before"]]
        if not open_:
            return None
        # One picture for all clean-ups still running.
        targets = sorted({e for r in open_ for e in r["deleted"] + r["trim"]})
        before = sum(r["rows_before"] for r in open_)
        # The kept entities go on writing while the recorder works: what they wrote since the start is kept too, or a
        # busy sensor (15,000 rows a day) keeps the clean-up "running" for ever
        t = time.time()
        after = sum(r["rows_after"] + sum(entities.get(e, {}).get("per_day", 0) for e in r["trim"]) * (t - r["at"]) / 86400
                    for r in open_)
        now = sum(entities.get(e, {}).get("rows", 0) for e in targets)
        progress = min(1.0, max(0.0, (before - now) / max(1, before - after)))
        # No fewer rows for 2 hours: the recorder is done with it, whatever the count says
        last = open_[-1]
        if now < last.get("low", float("inf")):
            last["low"], last["low_at"] = now, t
            self._save()
        stalled = t - last.get("low_at", t) > 2 * 3600
        if progress >= 0.97 or now <= after * 1.05 or stalled:
            for r in open_:
                r["finished"] = True
                r["rows_removed"] = max(0, r["rows_before"] - sum(entities.get(e, {}).get("rows", 0) for e in r["deleted"] + r["trim"]))
            if any(r.get("repack") for r in open_):
                self.hass.async_create_task(self._async_repack(open_[-1]))
            self._save()
            return None
        return {"id": open_[-1]["id"], "progress": round(progress, 3), "targets": targets, "at": open_[0]["at"]}

    # ---------- history ----------

    def history_view(self) -> list[dict[str, Any]]:
        """The undo history, newest first; a clean-up shows how much smaller the database got since."""
        now = self._cache[1]["size"] if self._cache else (sorted(self.sizes.items())[-1][1] if self.sizes else None)
        result = []
        newest = True  # the database's change is shown on the newest clean-up only, not counted twice
        for record in reversed(self.history):
            item = dict(record)
            if record["kind"] == "cleanup" and not newest:
                result.append(item)
                continue
            if record["kind"] == "cleanup":
                newest = False
                # The size before the first of the recent clean-ups: what the database was before it all began.
                before = max(
                    (r.get("size_before") or 0 for r in self.history
                     if r["kind"] == "cleanup" and record["at"] - r["at"] < 2 * 86400),
                    default=0,
                )
                # The real change of the database since just before the clean-up (the file shrinks after the repack);
                # before that, an estimate of what was freed inside it.
                before = before or record.get("size_before") or record.get("size_before_repack")
                saved = before - now if before and now else 0
                repack_started = record.get("repack_started")
                if saved > max(10_000_000, (before or 0) * 0.02):
                    item["saved"] = saved
                elif record.get("finished") and "rows_removed" not in record and record.get("rows_before") and self._all:
                    record["rows_removed"] = max(0, record["rows_before"] - sum(
                        self._all.get(e, {}).get("rows", 0) for e in record["deleted"] + record["trim"]))
                    self._save()
                if not item.get("saved") and record.get("rows_removed"):
                    item["freed"] = round(record["rows_removed"] * record.get("per_row", self._per_row))
                item["repacking"] = bool(repack_started) and not item.get("saved") and time.time() - repack_started < 7200
            result.append(item)
        return result

    async def async_undo(self, record_id: str) -> bool:
        record = next((r for r in self.history if r["id"] == record_id and not r["undone"]), None)
        if record is None or record["kind"] in ("cleanup", "stats"):
            return False  # a clean-up removed data; only a backup brings it back
        if record["kind"] == "rates":
            await rates.async_undo(self.hass, record["done"])
        elif record["kind"] == "filter":
            await rates.async_unfilter(self.hass, record["changes"])
        elif record["kind"] == "energy_devices":
            await energy.async_add_to_energy(self.hass, record["added"], back=True)
        else:
            for issue in sorted(record["issues"], key=lambda i: i["start"]):
                await energy.async_fix(self.hass, issue, back=True)
        record["undone"] = True
        self._save()
        self._cache = None
        return True


async def _made_backup(hass: HomeAssistant) -> bool:
    """Home Assistant's own backup - and whether one with the database was really saved somewhere (the call can
    return normally when the upload failed)."""
    from homeassistant.components.backup.const import DATA_MANAGER

    start = dt_util.utcnow() - timedelta(seconds=5)
    await hass.services.async_call("backup", "create_automatic", {}, blocking=True)
    try:
        backups, _errors = await hass.data[DATA_MANAGER].async_get_backups()
    except Exception:  # noqa: BLE001
        return False
    for b in backups.values():
        try:
            new = dt_util.parse_datetime(b.date) >= start
        except (TypeError, ValueError):
            new = False
        if new and b.database_included and any(a for a in (b.agents or {})):
            return True
    return False


def _backup_has_database(hass: HomeAssistant) -> bool:
    """Do Home Assistant's own automatic backups include the database? Only the built-in SQLite file is in a backup:
    MariaDB/PostgreSQL on another server never is. (Unknown: not taken for yes.)"""
    try:
        if not get_instance(hass).db_url.startswith(analysis.SQLITE):
            return False
    except Exception:  # noqa: BLE001
        return False
    try:
        from homeassistant.components.backup.const import DATA_MANAGER

        return bool(hass.data[DATA_MANAGER].config.data.create_backup.include_database)
    except Exception:  # noqa: BLE001 - can't be read: not taken for yes (the clean-up can still run without a backup)
        return False
