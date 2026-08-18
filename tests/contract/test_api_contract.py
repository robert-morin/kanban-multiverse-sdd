import argparse
import json
from pathlib import Path

import pytest
import requests


ROOT = Path(__file__).resolve().parents[2]
SEED_FIXTURE = ROOT / "contracts" / "seed-tasks.json"


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def _get(url: str, headers=None):
    response = requests.get(url, headers=headers, timeout=10)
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
    try:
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
    finally:
        _delete(f"{base_url}/api/v1/tasks/{created['id']}")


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
    assert unknown.status_code == 400
    assert_problem_details(unknown)

    missing_title = _post(f"{base_url}/api/v1/tasks", {"description": "details", "tags": []})
    assert missing_title.status_code == 400
    assert_problem_details(missing_title)

    blank_title = _post(f"{base_url}/api/v1/tasks", {"title": "   "})
    assert blank_title.status_code == 422
    assert_problem_details(blank_title)

    created = _post(f"{base_url}/api/v1/tasks", {"title": "Strict task"}).json()
    try:
        update_unknown = _put(f"{base_url}/api/v1/tasks/{created['id']}", {
            "title": "Strict task", "description": "details", "state": "To Do", "tags": [], "unexpected": True
        })
        assert update_unknown.status_code == 400
        assert_problem_details(update_unknown)

        state_unknown = requests.put(
            f"{base_url}/api/v1/tasks/{created['id']}/state",
            json={"state": "Done", "unexpected": True},
            timeout=10,
        )
        assert state_unknown.status_code == 400
        assert_problem_details(state_unknown)

        invalid_state = requests.put(
            f"{base_url}/api/v1/tasks/{created['id']}/state",
            json={"state": "Unknown"},
            timeout=10,
        )
        assert invalid_state.status_code == 422
        assert_problem_details(invalid_state)

        invalid_update_state = _put(f"{base_url}/api/v1/tasks/{created['id']}", {
            "title": "Strict task", "description": "details", "state": "Unknown", "tags": []
        })
        assert invalid_update_state.status_code == 422
        assert_problem_details(invalid_update_state)
    finally:
        _delete(f"{base_url}/api/v1/tasks/{created['id']}")

    null_tag = _post(f"{base_url}/api/v1/tasks", {"title": "Null tag", "tags": [None]})
    assert null_tag.status_code == 422
    assert_problem_details(null_tag)

    for payload in [
        {"title": None},
        {"title": "Task", "description": None},
        {"title": "Task", "tags": None},
    ]:
        null_field = _post(f"{base_url}/api/v1/tasks", payload)
        assert null_field.status_code == 422
        assert_problem_details(null_field)

    created = _post(f"{base_url}/api/v1/tasks", {"title": "Null update"}).json()
    try:
        for field in ["title", "description", "tags", "state"]:
            payload = {"title": "Null update", "description": "details", "state": "To Do", "tags": []}
            payload[field] = None
            null_field = _put(f"{base_url}/api/v1/tasks/{created['id']}", payload)
            assert null_field.status_code == 422
            assert_problem_details(null_field)

        null_tag_element = _put(f"{base_url}/api/v1/tasks/{created['id']}", {
            "title": "Null update", "description": "details", "state": "To Do", "tags": [None]
        })
        assert null_tag_element.status_code == 422
        assert_problem_details(null_tag_element)

        null_state = requests.put(
            f"{base_url}/api/v1/tasks/{created['id']}/state",
            json={"state": None},
            timeout=10,
        )
        assert null_state.status_code == 422
        assert_problem_details(null_state)
    finally:
        _delete(f"{base_url}/api/v1/tasks/{created['id']}")

    not_found = _get(f"{base_url}/api/v1/tasks/999999")
    assert not_found.status_code == 404
    assert_problem_details(not_found)

    method_not_allowed = requests.post(f"{base_url}/api/v1/health", timeout=10)
    assert method_not_allowed.status_code == 405
    assert_problem_details(method_not_allowed)

    unsupported = requests.post(
        f"{base_url}/api/v1/tasks",
        data="{\"title\":\"Task\"}",
        headers={"Content-Type": "text/plain"},
        timeout=10,
    )
    assert unsupported.status_code == 415
    assert_problem_details(unsupported)

    for method, path in [
        ("post", f"{base_url}/api/v1/tasks"),
        ("put", f"{base_url}/api/v1/tasks/101"),
        ("put", f"{base_url}/api/v1/tasks/101/state"),
    ]:
        missing_body = requests.request(method, path, timeout=10)
        assert missing_body.status_code == 400
        assert_problem_details(missing_body)

        non_json = requests.request(
            method,
            path,
            data="{}",
            headers={"Content-Type": "text/plain"},
            timeout=10,
        )
        assert non_json.status_code == 415
        assert_problem_details(non_json)

    preflight = requests.options(
        f"{base_url}/api/v1/tasks",
        headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST"},
        timeout=10,
    )
    assert preflight.status_code in {200, 204}
    assert preflight.headers.get("Access-Control-Allow-Origin") == "http://localhost:3000"

    denied = _get(f"{base_url}/api/v1/health", {"Origin": "http://evil.example"})
    assert "Access-Control-Allow-Origin" not in denied.headers


def assert_problem_details(response):
    assert response.headers.get("Content-Type", "").startswith("application/problem+json")
    payload = response.json()
    assert {"type", "title", "status", "detail"} <= set(payload)
    assert payload["status"] == response.status_code


