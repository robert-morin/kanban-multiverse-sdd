import json
from pathlib import Path


def test_seed_matches_canonical_fixture(service):
    root = Path(__file__).resolve().parents[3]
    expected = json.loads((root / "contracts" / "seed-tasks.json").read_text(encoding="utf-8"))["tasks"]
    actual = {task.id: task.to_dict() for task in service.get_all_tasks()}

    assert set(actual) == {item["id"] for item in expected}
    for item in expected:
        assert actual[item["id"]] == item
