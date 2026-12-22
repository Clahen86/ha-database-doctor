"""The Disk tab: what the disk is used for (Supervisor), what grew, the backups and junk in the config folder."""

from __future__ import annotations

import os
import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest

from custom_components.database_doctor import disk
from custom_components.database_doctor.doctor import Doctor

TREE = {"id": "root", "bytes": 36e9, "total": 84e9, "children": [
    {"id": "system", "bytes": 25e9, "children": []},
    {"id": "addons_data", "bytes": 6e9, "children": [
        {"id": "f7c01bb7_claude_terminal", "bytes": 2.2e9, "children": []},
        {"id": "core_mariadb", "bytes": 1.7e9, "children": []}]},
    {"id": "addons_config", "bytes": 1e7, "children": []},
    {"id": "backup", "bytes": 3.6e9, "children": []},
    {"id": "homeassistant", "bytes": 5.8e8, "children": []},
    {"id": "ssl", "bytes": 1e4, "children": []},
]}
INFO = {"core_mariadb": {"name": "MariaDB", "state": "started"}, "f7c01bb7_claude_terminal": {"name": "Terminal", "state": "started"},
        "a0d7b954_ssh": {"name": "SSH", "state": "stopped"}}


def test_parse_usage():
    u = disk.parse_usage(TREE, INFO)
    assert u["parts"]["system"] == 25e9 and u["parts"]["apps"] == 6e9 + 1e7 and u["parts"]["homeassistant"] == 5.8e8 + 1e4
    assert [a["name"] for a in u["apps"]] == ["Terminal", "MariaDB"]
    assert [a["name"] for a in u["running"]] == ["MariaDB", "Terminal"]  # stopped apps can't be restarted to free space


def test_growth_system_and_app():
    u = disk.parse_usage(TREE, INFO)
    days = {"2026-12-10": {"system": 13e9, "apps": {"f7c01bb7_claude_terminal": 0.1e9}},
            "2026-12-15": {"system": 20e9, "apps": {"f7c01bb7_claude_terminal": 2.0e9}}}
    found = disk.growth(days, u, "2026-12-22")
    by = {g["kind"]: g for g in found}
    assert by["system"]["bytes"] == 12e9 and by["system"]["since"] == "2026-12-10"
    assert by["app"]["name"] == "Terminal" and by["app"]["bytes"] == pytest.approx(2.1e9)
    assert disk.growth({}, u, "2026-12-22") == []  # nothing to compare with on the first day
    assert disk.growth({"2026-12-21": {"system": 24e9, "apps": {}}}, u, "2026-12-22") == []  # 1 GB: normal
    days = disk.note(days, u, "2026-12-22")
    assert days["2026-12-22"]["system"] == 25e9 and len(days) == 3


def test_backup_summary():
    now = time.time()
    old = time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime(now - 60 * 86400))
    items = [{"id": f"a{i}", "name": "Automatic", "date": f"2026-12-{10 + i}T05:00:00+01:00", "bytes": 1e9, "local": True,
              "outside": False, "automatic": True} for i in range(5)]
    items.append({"id": "m1", "name": "Before update", "date": old, "bytes": 2e9, "local": True, "outside": False, "automatic": False})
    s = disk.summarise(items, {"copies": None, "days": None}, ["hassio.local"], "daily", now)
    keys = {f["key"]: f for f in s["findings"]}
    assert "only_here" in keys  # all on this disk
    assert keys["keep_all"]["n"] == 5 and keys["keep_all"]["bytes"] == 2e9  # keeping the newest 3 frees 2
    assert s["old_manual"] == ["m1"] and s["local_bytes"] == 7e9 and s["items"][0]["id"] == "a4"
    s = disk.summarise(items, {"copies": 3, "days": None}, ["hassio.local", "cloud.cloud"], "daily", now)
    assert s["findings"] == []  # kept somewhere else too, and a number of copies is chosen


def test_junk_and_old_logs(tmp_path):
    (tmp_path / "tts").mkdir()
    (tmp_path / "tts" / "a.mp3").write_bytes(b"x" * 2_000_000)
    (tmp_path / "home-assistant.log").write_bytes(b"x" * 3_000_000)
    (tmp_path / "home-assistant.log.1").write_bytes(b"x" * 2_000_000)
    (tmp_path / "home-assistant.log.fault").write_bytes(b"")
    (tmp_path / "automations.yaml.bak-x").write_bytes(b"x" * 11_000_000)
    found = {j["kind"]: j for j in disk.junk(str(tmp_path))}
    assert found["tts"]["bytes"] == 2_000_000 and found["tts"]["removable"]
    assert found["logs"]["count"] == 2 and found["logs"]["bytes"] == 2_000_000
    assert not found["copies"]["removable"]  # old copies are the user's: only shown
    assert disk.remove_old_logs(str(tmp_path)) == 2_000_000
    assert os.path.exists(tmp_path / "home-assistant.log")  # the log Home Assistant writes now stays
    assert not os.path.exists(tmp_path / "home-assistant.log.1")
    assert os.path.exists(tmp_path / "automations.yaml.bak-x")


async def test_doctor_disk_and_watch(hass, tmp_path):
    doc = Doctor(hass)
    doc.disk_days = {"2026-12-01": {"system": 1e9, "apps": {}}}
    doc.store = SimpleNamespace(async_delay_save=lambda *a: None)
    with patch.object(disk, "async_usage", AsyncMock(return_value=disk.parse_usage(TREE, INFO))), \
         patch.object(disk, "async_backups", AsyncMock(return_value=None)), \
         patch("custom_components.database_doctor.doctor.time.strftime", side_effect=lambda f, *a: "2026-12-10" if f == "%Y-%m-%d" else "2026-50"):
        result = await doc.async_disk(fresh=True)
        assert result["growth"][0]["kind"] == "system" and result["free"] > 0
        assert "2026-12-10" in doc.disk_days
        with patch("custom_components.database_doctor.doctor.persistent_notification.async_create") as notify:
            await doc._async_watch_disk()
            await doc._async_watch_disk()  # said once a week
        assert notify.call_count == 1 and "System" in notify.call_args[0][1]


async def test_disk_action_restart_only_known_app(hass):
    doc = Doctor(hass)
    doc.store = SimpleNamespace(async_delay_save=lambda *a: None)
    client = SimpleNamespace(addons=SimpleNamespace(restart_addon=AsyncMock()))
    with patch.object(disk, "_app_info", return_value=INFO), \
         patch("homeassistant.components.hassio.get_supervisor_client", return_value=client, create=True):
        await doc.async_disk_action("restart_app", "core_mariadb")
        client.addons.restart_addon.assert_awaited_once_with("core_mariadb")
        with pytest.raises(ValueError):
            await doc.async_disk_action("restart_app", "evil")
    assert doc.history[-1]["kind"] == "disk"
