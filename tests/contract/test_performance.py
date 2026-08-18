import time

import requests


def test_warm_endpoint_latency(base_url):
    endpoints = [
        ("GET", "/api/v1/health", None),
        ("GET", "/api/v1/metadata", None),
        ("GET", "/api/v1/board", None),
        ("GET", "/api/v1/tasks", None),
    ]

    for method, path, payload in endpoints:
        response = requests.request(method, f"{base_url}{path}", json=payload, timeout=10)
        assert response.ok

    create = requests.post(
        f"{base_url}/api/v1/tasks",
        json={"title": "Performance task", "description": "smoke", "tags": ["perf"]},
        timeout=10,
    )
    assert create.status_code == 201
    task_id = create.json()["id"]

    operations = [
        ("GET", "/api/v1/health", None),
        ("GET", "/api/v1/metadata", None),
        ("GET", "/api/v1/board", None),
        ("GET", "/api/v1/tasks", None),
        ("PUT", f"/api/v1/tasks/{task_id}", {"title": "Performance task updated", "description": "smoke", "state": "To Do", "tags": ["perf"]}),
        ("PUT", f"/api/v1/tasks/{task_id}/state", {"state": "In Progress"}),
        ("DELETE", f"/api/v1/tasks/{task_id}", None),
    ]

    for method, path, payload in operations:
        started = time.perf_counter()
        response = requests.request(method, f"{base_url}{path}", json=payload, timeout=10)
        elapsed_ms = (time.perf_counter() - started) * 1000
        assert response.status_code in {200, 204}
        assert elapsed_ms < 1000, f"{method} {path} took {elapsed_ms:.1f} ms"
