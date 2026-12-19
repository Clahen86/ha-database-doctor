"""What makes the backup big: the database and the biggest things in the config folder - with what kind of thing
each is (log files, pictures, a cache, a git repository, old copies), so the user can tell what is worth keeping.

Nothing is removed here: files in the config folder are the user's own. Read once in a while (it walks the folder)."""

from __future__ import annotations

import os
import time
from typing import Any

MIN_BYTES = 20_000_000  # smaller than this isn't worth mentioning
MAX_SECONDS = 20  # a very big folder: what was counted until then
_IMAGES = (".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".mov", ".heic")


def _kind(name: str, sizes: dict[str, int]) -> str:
    """What a folder or file mostly is."""
    low = name.lower()
    if low in (".git",) or sizes.get("git", 0) > sizes.get("_total", 1) * 0.6:
        return "git"
    if low in (".cache", "__pycache__", "deps", "tts") or "cache" in low:
        return "cache"
    if ".bak" in low or "backup" in low or low.startswith("_bak") or sizes.get("bak", 0) > sizes.get("_total", 1) * 0.6:
        return "copies"
    if low in ("log", "logs") or low.endswith(".log") or sizes.get("log", 0) > sizes.get("_total", 1) * 0.6:
        return "logs"
    if sizes.get("image", 0) > sizes.get("_total", 1) * 0.6:
        return "images"
    return "other"


def _walk(path: str, deadline: float) -> dict[str, int]:
    """Bytes in a folder, and how much of it is git, logs, pictures and old copies."""
    out = {"_total": 0, "git": 0, "log": 0, "image": 0, "bak": 0}
    for root, dirs, files in os.walk(path, followlinks=False):
        if time.monotonic() > deadline:
            break
        in_git = f"{os.sep}.git" in root or root.endswith(".git")
        in_log = any(p in ("log", "logs") for p in root.lower().split(os.sep))
        for f in files:
            try:
                n = os.lstat(os.path.join(root, f)).st_size
            except OSError:
                continue
            out["_total"] += n
            low = f.lower()
            if in_git:
                out["git"] += n
            elif in_log or low.endswith(".log") or ".log." in low:
                out["log"] += n
            elif low.endswith(_IMAGES):
                out["image"] += n
            elif ".bak" in low or ".before-" in low:
                out["bak"] += n
    return out


def breakdown(config_dir: str) -> list[dict[str, Any]]:
    """The biggest folders and files at the top of the config folder, biggest first: [{name, bytes, kind}]."""
    deadline = time.monotonic() + MAX_SECONDS
    items = []
    try:
        names = os.listdir(config_dir)
    except OSError:
        return []
    for name in names:
        path = os.path.join(config_dir, name)
        if name.startswith("home-assistant_v2.db"):
            continue  # the database is told on its own
        try:
            if os.path.islink(path):
                continue
            if os.path.isdir(path):
                sizes = _walk(path, deadline)
            else:
                n = os.path.getsize(path)
                sizes = {"_total": n, "log": n if name.lower().endswith(".log") else 0, "image": 0, "git": 0,
                         "bak": n if ".bak" in name.lower() else 0}
        except OSError:
            continue
        if sizes["_total"] >= MIN_BYTES:
            items.append({"name": name, "bytes": sizes["_total"], "kind": _kind(name, sizes)})
    items.sort(key=lambda x: -x["bytes"])
    return items[:8]
