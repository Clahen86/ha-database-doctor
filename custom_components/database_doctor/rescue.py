"""Bring the history back: long-term statistics from another database into this one.

Three times this is needed:
- the database broke: Home Assistant renamed it (home-assistant_v2.db.corrupt.<time>) and started an empty one - the
  graphs and the energy dashboard start from nothing;
- a backup has the years that are gone (a new database, a reset);
- the database moved (SQLite -> MariaDB or back): the old one still has everything.

What is read: the long-term statistics (one row an hour: mean/min/max, or the meter's sum) - what long graphs and the
energy dashboard show. Detailed history (every value, kept 10 days by default) is not moved.

Safe by design: only hours BEFORE the first hour this database has for a statistic are added, never over one it has,
and only for statistics that exist here with the same unit - through Home Assistant's own import. For a meter whose
counting started again at 0, the later sums are shifted with Home Assistant's own "adjust sum", so the energy
dashboard has no jump where the two meet. A broken file is read as far as it can be: what can't be read is skipped.
"""

from __future__ import annotations

from datetime import datetime, timezone
import glob
import json
import logging
import os
import shutil
import tarfile
from typing import Any

from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)
WORK = "database_doctor_rescue"  # a folder in the config folder for a database taken out of a backup (removed after)


# ---------- where history can come from ----------

def _current_file(db_url: str) -> str | None:
    return os.path.realpath(db_url.removeprefix("sqlite:///")) if db_url.startswith("sqlite:///") else None


def find_sources(config_dir: str, db_url: str, backup_dir: str = "/backup") -> list[dict[str, Any]]:
    """Broken databases Home Assistant put aside, other database files, and backups that hold a database."""
    current = _current_file(db_url)
    out: list[dict[str, Any]] = []
    for path in sorted(glob.glob(os.path.join(config_dir, "home-assistant*.db*"))):
        real = os.path.realpath(path)
        if real == current or path.endswith(("-wal", "-shm", "-journal")) or not os.path.isfile(path):
            continue
        st = os.stat(path)
        kind = "corrupt" if ".corrupt." in os.path.basename(path) else "old"
        out.append({"id": f"file:{os.path.basename(path)}", "kind": kind, "name": os.path.basename(path), "size": st.st_size,
                    "date": datetime.fromtimestamp(st.st_mtime, timezone.utc).isoformat()})
    for path in sorted(glob.glob(os.path.join(backup_dir, "*.tar")), key=os.path.getmtime, reverse=True)[:20]:
        info = _backup_info(path)
        if info:
            out.append(info)
    return out


def _backup_info(path: str) -> dict[str, Any] | None:
    """A backup with Home Assistant's data in it (and whether it is encrypted)."""
    try:
        with tarfile.open(path) as tar:
            names = tar.getnames()
            meta = {}
            if "./backup.json" in names or "backup.json" in names:
                f = tar.extractfile("./backup.json" if "./backup.json" in names else "backup.json")
                meta = json.loads(f.read()) if f else {}
    except (OSError, tarfile.TarError, ValueError):
        return None
    ha = next((n for n in names if n.lstrip("./").startswith("homeassistant.tar")), None)
    if not ha:
        return None
    return {"id": f"backup:{os.path.basename(path)}", "kind": "backup", "name": meta.get("name") or os.path.basename(path),
            "size": os.path.getsize(path), "date": meta.get("date"), "encrypted": bool(meta.get("protected")),
            "has_db": not (meta.get("homeassistant") or {}).get("exclude_database", False)}


def open_source(config_dir: str, source_id: str, backup_dir: str = "/backup") -> tuple[str, str | None]:
    """A database URL to read from, and a folder to remove when done (a database taken out of a backup)."""
    kind, _, name = source_id.partition(":")
    if kind == "file":
        path = os.path.join(config_dir, os.path.basename(name))
        if not os.path.isfile(path):
            raise ValueError("not_found")
        return f"sqlite:///file:{path}?mode=ro&uri=true", None
    if kind == "backup":
        path = os.path.join(backup_dir, os.path.basename(name))
        work = os.path.join(config_dir, WORK)
        os.makedirs(work, exist_ok=True)
        db = _extract_db(path, work)
        return f"sqlite:///file:{db}?mode=ro&uri=true", work
    if kind == "url":
        return name, None
    raise ValueError("unknown")


def _extract_db(backup: str, work: str) -> str:
    """The database file inside a backup's homeassistant.tar(.gz) - read as a stream, nothing else is taken out."""
    with tarfile.open(backup) as tar:
        inner_name = next((n for n in tar.getnames() if n.lstrip("./").startswith("homeassistant.tar")), None)
        if inner_name is None:
            raise ValueError("no_ha")
        inner = tar.extractfile(inner_name)
        if inner is None:
            raise ValueError("no_ha")
        try:
            with tarfile.open(fileobj=inner, mode="r|*") as ha:
                for member in ha:
                    if os.path.basename(member.name) == "home-assistant_v2.db" and member.isfile():
                        out = os.path.join(work, "home-assistant_v2.db")
                        src = ha.extractfile(member)
                        with open(out, "wb") as dst:
                            shutil.copyfileobj(src, dst, 1 << 20)
                        return out
        except tarfile.ReadError as err:
            raise ValueError("encrypted") from err  # a protected backup isn't a plain tar
    raise ValueError("no_db")


# ---------- reading ----------

def _engine(url: str):
    from sqlalchemy import create_engine

    return create_engine(url, connect_args={"uri": True} if url.startswith("sqlite") else {})


def _start_col(conn) -> str:
    from sqlalchemy import text

    try:
        conn.execute(text("SELECT start_ts FROM statistics LIMIT 1"))
        return "start_ts"
    except Exception:  # noqa: BLE001 - an old schema: a datetime column
        return "start"


def _ts(value: Any) -> float:
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, datetime):
        return (value if value.tzinfo else value.replace(tzinfo=timezone.utc)).timestamp()
    return datetime.fromisoformat(str(value)).replace(tzinfo=timezone.utc).timestamp()


def read_meta(url: str) -> dict[str, dict[str, Any]]:
    """statistic_id -> {id, unit, has_sum} in the other database."""
    from sqlalchemy import text

    eng = _engine(url)
    try:
        with eng.connect() as conn:
            rows = conn.execute(text("SELECT id, statistic_id, unit_of_measurement, has_sum FROM statistics_meta")).fetchall()
    finally:
        eng.dispose()
    return {r[1]: {"id": r[0], "unit": r[2], "has_sum": bool(r[3])} for r in rows}


def read_rows(url: str, meta_id: int, before: float | None) -> list[dict[str, Any]]:
    """The other database's hourly rows of one statistic, before a time (all when None). [] when they can't be read."""
    from sqlalchemy import text

    eng = _engine(url)
    try:
        with eng.connect() as conn:
            col = _start_col(conn)
            last = "last_reset_ts" if col == "start_ts" else "last_reset"
            q = f"SELECT {col}, mean, min, max, state, sum, {last} FROM statistics WHERE metadata_id = :m ORDER BY {col}"  # noqa: S608 - fixed column names
            rows = conn.execute(text(q), {"m": meta_id}).fetchall()
    except Exception:  # noqa: BLE001 - a broken page: this statistic can't be read
        _LOGGER.debug("Statistic %s could not be read", meta_id, exc_info=True)
        return []
    finally:
        eng.dispose()
    out = []
    for r in rows:
        try:
            t = _ts(r[0])
        except (TypeError, ValueError):
            continue
        if before is not None and t >= before:
            break
        out.append({"t": t, "mean": r[1], "min": r[2], "max": r[3], "state": r[4], "sum": r[5],
                    "last_reset": _ts(r[6]) if r[6] is not None else None})
    return out


def merge_shift(old_last: dict[str, Any], first: dict[str, Any] | None) -> float:
    """How much the sums from the first hour here on must move, so the meter goes on from where the old one stopped.

    The meter's own readings (state) tell the use across the gap; without them, the first hour here counts from 0."""
    if first is None:
        return 0.0
    o_sum, n_sum = float(old_last.get("sum") or 0), float(first.get("sum") or 0)
    o_state, n_state = old_last.get("state"), first.get("state")
    use = n_sum
    if isinstance(o_state, (int, float)) and isinstance(n_state, (int, float)) and n_state >= o_state:
        use = n_state - o_state
    return round(o_sum + use - n_sum, 6)


# ---------- in Home Assistant ----------

def _firsts(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """statistic_id -> this database's first hour (start, sum, state)."""
    from sqlalchemy import text

    from homeassistant.components.recorder.util import session_scope

    q = text(
        "SELECT m.statistic_id, s.start_ts, s.sum, s.state FROM statistics s "
        "JOIN statistics_meta m ON m.id = s.metadata_id "
        "JOIN (SELECT metadata_id, MIN(start_ts) AS t FROM statistics GROUP BY metadata_id) f "
        "ON f.metadata_id = s.metadata_id AND f.t = s.start_ts"
    )
    with session_scope(hass=hass, read_only=True) as session:
        return {r[0]: {"t": float(r[1]), "sum": r[2], "state": r[3]} for r in session.execute(q).fetchall()}


class Rescue:
    """One rescue at a time: look at a source, then bring the chosen statistics in."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.status: dict[str, Any] = {"state": "idle"}
        self._scan: dict[str, Any] | None = None

    async def async_sources(self) -> list[dict[str, Any]]:
        from homeassistant.components.recorder import get_instance

        return await self.hass.async_add_executor_job(find_sources, self.hass.config.config_dir, get_instance(self.hass).db_url)

    async def async_scan(self, source_id: str) -> dict[str, Any]:
        from homeassistant.components.recorder import get_instance
        from homeassistant.components.recorder.statistics import get_metadata

        self.cleanup()
        inst = get_instance(self.hass)
        url, work = await self.hass.async_add_executor_job(open_source, self.hass.config.config_dir, source_id)
        try:
            old = await self.hass.async_add_executor_job(read_meta, url)
        except Exception as err:  # noqa: BLE001 - too broken to read even the list
            if work:
                await self.hass.async_add_executor_job(shutil.rmtree, work, True)
            raise ValueError("unreadable") from err
        here = await inst.async_add_executor_job(lambda: get_metadata(self.hass))
        firsts = await inst.async_add_executor_job(_firsts, self.hass)
        items, missing, unit = [], 0, 0
        for sid, m in old.items():
            if sid not in here:
                missing += 1
                continue
            meta = here[sid][1]
            if (meta.get("unit_of_measurement") or "") != (m["unit"] or ""):
                unit += 1
                continue
            items.append({"statistic_id": sid, "name": meta.get("name") or sid, "sum": bool(meta.get("has_sum")),
                          "meta_id": m["id"], "before": firsts.get(sid, {}).get("t")})
        self._scan = {"source": source_id, "url": url, "work": work, "items": items, "firsts": firsts}
        # how much each would bring (the first 400: a quick look, the rest is read when brought in)
        shown = []
        for it in items[:400]:
            rows = await self.hass.async_add_executor_job(read_rows, url, it["meta_id"], it["before"])
            if rows:
                shown.append({"statistic_id": it["statistic_id"], "name": it["name"], "hours": len(rows), "sum": it["sum"],
                              "from": rows[0]["t"], "to": rows[-1]["t"]})
        shown.sort(key=lambda x: (not x["sum"], -x["hours"]))
        return {"items": shown, "more": max(0, len(items) - 400), "missing": missing, "unit_changed": unit,
                "from": min((x["from"] for x in shown), default=None), "to": max((x["to"] for x in shown), default=None)}

    def cleanup(self) -> None:
        if self._scan and self._scan.get("work"):
            shutil.rmtree(self._scan["work"], ignore_errors=True)
        self._scan = None

    async def async_bring(self, source_id: str, ids: list[str] | None) -> None:
        """The chosen statistics (all when None) brought in - in the background; status() tells how far."""
        from homeassistant.components.recorder import get_instance
        from homeassistant.components.recorder.statistics import (
            async_add_external_statistics,
            async_import_statistics,
            get_metadata,
        )

        if not self._scan or self._scan["source"] != source_id:
            await self.async_scan(source_id)
        scan = self._scan
        assert scan is not None
        inst = get_instance(self.hass)
        here = await inst.async_add_executor_job(lambda: get_metadata(self.hass))
        chosen = [it for it in scan["items"] if ids is None or it["statistic_id"] in set(ids)]
        self.status = {"state": "running", "done": 0, "total": len(chosen), "hours": 0, "failed": 0}
        try:
            for it in chosen:
                sid = it["statistic_id"]
                rows = await self.hass.async_add_executor_job(read_rows, scan["url"], it["meta_id"], it["before"])
                if not rows or sid not in here:
                    self.status["failed"] += 0 if rows else 1
                    self.status["done"] += 1
                    continue
                meta = dict(here[sid][1])
                data = []
                for r in rows:
                    d = {"start": datetime.fromtimestamp(r["t"], timezone.utc)}
                    for k in ("mean", "min", "max", "state", "sum"):
                        if r[k] is not None:
                            d[k] = r[k]
                    if r["last_reset"] is not None:
                        d["last_reset"] = datetime.fromtimestamp(r["last_reset"], timezone.utc)
                    data.append(d)
                add = async_add_external_statistics if ":" in sid else async_import_statistics
                for i in range(0, len(data), 5000):
                    add(self.hass, meta, data[i:i + 5000])
                first = scan["firsts"].get(sid)
                if meta.get("has_sum") and first:
                    shift = merge_shift(rows[-1], first)
                    if shift:
                        inst.async_adjust_statistics(sid, datetime.fromtimestamp(first["t"], timezone.utc), shift,
                                                     meta.get("unit_of_measurement") or "")
                self.status["hours"] += len(rows)
                self.status["done"] += 1
            await inst.async_block_till_done()
            self.status["state"] = "done"
        except Exception as err:  # noqa: BLE001 - told in the panel
            _LOGGER.exception("Bringing history back stopped")
            self.status |= {"state": "failed", "error": str(err)[:200]}
        finally:
            self.cleanup()
