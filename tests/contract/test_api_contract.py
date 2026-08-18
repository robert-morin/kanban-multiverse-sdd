import argparse
import json
from pathlib import Path

import pytest
import requests


ROOT = Path(__file__).resolve().parents[2]
SEED_FIXTURE = ROOT / "contracts" / "seed-tasks.json"


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def _get(url: str):
    response = requests.get(url, timeout=10)
    return response


def _post(url: str, payload):
    return requests.post(url, json=payload, timeout=10)


def _put(url: str, payload):
    return requests.put(url, json=payload, timeout=10)


def _delete(url: str):
    return requests.delete(url, timeout=10)


def test_health_and_metadata(base_url):
    health = _get(f"{base_url}/api/v1/health")
    assert health.status_code in {200, 503}
    metadata = _get(f"{base_url}/api/v1/metadata")
    assert metadata.status_code == 200
    payload = metadata.json()
    assert payload["name"]
    assert payload["frameworkVersion"]
    assert payload["applicationVersion"]


def test_seed_parity(base_url):
    tasks = _get(f"{base_url}/api/v1/tasks")
    assert tasks.status_code == 200
    payload = tasks.json()
    expected = load_json(SEED_FIXTURE)["tasks"]
    assert len(payload) == len(expected)
    expected_by_id = {task["id"]: task for task in expected}
    actual_by_id = {task["id"]: task for task in payload}
    assert set(actual_by_id) == set(expected_by_id)
    for task_id, exp in expected_by_id.items():
        actual = actual_by_id[task_id]
        assert actual["id"] == exp["id"]
        assert actual["title"] == exp["title"]
        assert actual["description"] == exp["description"]
        assert actual["state"] == exp["state"]
        assert actual["createdAt"] == exp["createdAt"]
        assert actual["updatedAt"] == exp["updatedAt"]
        assert actual["tags"] == exp["tags"]


def test_create_and_update_roundtrip(base_url):
    payload = {"title": "New task", "description": "Task description", "tags": ["demo"]}
    response = _post(f"{base_url}/api/v1/tasks", payload)
    assert response.status_code == 201, response.text
    created = response.json()
    assert created["title"] == "New task"
    assert created["state"] == "To Do"
    assert created["tags"] == ["demo"]

    updated = _put(f"{base_url}/api/v1/tasks/{created['id']}", {
        "title": "Updated task",
        "description": "Updated description",
        "state": "In Progress",
        "tags": ["demo", "review"]
    })
    assert updated.status_code == 200, updated.text
    data = updated.json()
    assert data["title"] == "Updated task"
    assert data["state"] == "In Progress"


def test_delete_task(base_url):
    payload = {"title": "Delete me", "description": "Will be removed", "tags": ["delete"]}
    created = _post(f"{base_url}/api/v1/tasks", payload)
    task_id = created.json()["id"]
    deleted = _delete(f"{base_url}/api/v1/tasks/{task_id}")
    assert deleted.status_code == 204


def test_validation_errors(base_url):
    bad = _post(f"{base_url}/api/v1/tasks", {"title": "  ", "description": "", "tags": []})
    assert bad.status_code in {400, 422}
    assert_problem_details(bad)

    unknown = _post(f"{base_url}/api/v1/tasks", {"title": "valid", "unexpected": True})
    assert unknown.status_code in {400, 422}
    assert_problem_details(unknown)


def assert_problem_details(response):
    assert response.headers.get("Content-Type", "").startswith("application/problem+json")
    payload = response.json()
    assert {"type", "title", "status", "detail"} <= set(payload)
    assert payload["status"] == response.status_code


