"""Advice: days to keep from what graphs show, a forgotten "Never touch", fewer days for everything, and what makes
the backup big."""

from __future__ import annotations

import os
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.database_doctor import backupsize, usage
from custom_components.database_doctor.doctor import Doctor


def test_graph_days_and_uses():
    assert usage.graph_days({"type": "history-graph", "hours_to_show": 48}) == 2
    assert usage.graph_days({"type": "history-graph"}) == 1
    assert usage.graph_days({"type": "custom:apexcharts-card", "graph_span": "1w"}) == 7
    assert usage.graph_days({"type": "statistics-graph", "days_to_show": 365}) == 0  # long-term statistics: none of the detail
    assert usage.graph_days({"type": "custom:plotly-graph"}) is None
    uses: dict = {}
    usage._walk_cards({"cards": [{"type": "history-graph", "hours_to_show": 72, "entities": ["sensor.a"]},
                                 {"type": "custom:mini-graph-card", "entities": [{"entity": "sensor.a"}]},
                                 {"type": "custom:plotly-graph", "entities": [{"entity": "sensor.b"}]}]}, "Home", uses)
    assert uses["sensor.a"][0]["days"] == 3 and uses["sensor.a"][0]["history"]
    assert uses["sensor.b"][0]["days"] is None


def _e(eid, bytes_, per_day, uses, protected=False, days=None):
    return {"entity_id": eid, "name": eid, "bytes": bytes_, "per_day": per_day, "deleted": False, "used_in": uses,
            "protected": protected, "history_used": any(u.get("history") for u in uses), "history_days": days}


def test_recommendations():
    doc = Doctor.__new__(Doctor)
    doc.hass = SimpleNamespace()
    result = {"size": 1_000_000_000, "rows": 1_000_000, "entities": [  # 1000 bytes a row
        _e("sensor.power", 400_000_000, 14_000, [{"kind": "graph", "name": "Home", "history": True, "days": 2}], days=2),
        _e("sensor.old_ai", 300_000_000, 10_000, [], protected=True),
        _e("sensor.energy", 200_000_000, 2_000, [{"kind": "energy", "name": "Energy", "history": True, "days": None}], days=None),
    ]}
    with patch("custom_components.database_doctor.doctor.get_instance", return_value=SimpleNamespace(keep_days=30)):
        recs = doc._recommend(result)
    by = {r["kind"]: r for r in recs}
    assert by["keep"]["entity_id"] == "sensor.power" and by["keep"]["days"] == 4
    assert by["keep"]["bytes"] == 400_000_000 - 14_000 * 4 * 1000
    assert by["unprotect"]["entity_id"] == "sensor.old_ai" and by["unprotect"]["days"] == 3
    assert by["keep_all"]["days"] == 10 and by["keep_all"]["from"] == 30 and "purge_keep_days: 10" in by["keep_all"]["yaml"]
    assert not any(r.get("entity_id") == "sensor.energy" for r in recs)  # Energy is never trimmed by advice
    # something reads all of it (code outside): no fewer days for everything
    result["entities"].append(_e("sensor.x", 1000, 10, [{"kind": "outside", "name": "AppDaemon", "history": True, "days": None}]))
    with patch("custom_components.database_doctor.doctor.get_instance", return_value=SimpleNamespace(keep_days=30)):
        assert not any(r["kind"] == "keep_all" for r in doc._recommend(result))


def test_backup_breakdown(tmp_path):
    big = b"x" * 21_000_000
    (tmp_path / "z2m" / "log" / "2026").mkdir(parents=True)
    (tmp_path / "z2m" / "log" / "2026" / "log.log").write_bytes(big)
    (tmp_path / "pics").mkdir()
    (tmp_path / "pics" / "a.jpg").write_bytes(big)
    (tmp_path / ".cache").mkdir()
    (tmp_path / ".cache" / "b").write_bytes(big)
    (tmp_path / "small").mkdir()
    (tmp_path / "home-assistant_v2.db").write_bytes(big)  # told on its own
    got = {p["name"]: p["kind"] for p in backupsize.breakdown(str(tmp_path))}
    assert got == {"z2m": "logs", "pics": "images", ".cache": "cache"}
