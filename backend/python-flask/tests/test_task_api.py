def test_health_metadata_and_board(client):
    assert client.get("/api/v1/health").get_json() == {"status": "ok"}

    metadata = client.get("/api/v1/metadata")
    assert metadata.status_code == 200
    assert metadata.get_json()["name"] == "Flask"
    assert metadata.get_json()["frameworkVersion"] == "3.1.x"

    board = client.get("/api/v1/board")
    assert board.status_code == 200
    assert board.get_json()["states"] == ["To Do", "In Progress", "Done"]
    assert len(board.get_json()["tasks"]) == 5


def test_crud_and_state_move_statuses(client):
    created = client.post("/api/v1/tasks", json={"title": "API task", "description": "Details", "tags": ["demo"]})
    assert created.status_code == 201
    task_id = created.get_json()["id"]
    assert created.get_json()["state"] == "To Do"

    updated = client.put(f"/api/v1/tasks/{task_id}", json={
        "title": "Updated", "description": "Changed", "state": "In Progress", "tags": ["demo", "review"]
    })
    assert updated.status_code == 200
    assert updated.get_json()["state"] == "In Progress"

    moved = client.put(f"/api/v1/tasks/{task_id}/state", json={"state": "Done"})
    assert moved.status_code == 200
    assert moved.get_json()["state"] == "Done"

    assert client.delete(f"/api/v1/tasks/{task_id}").status_code == 204
    assert client.get(f"/api/v1/tasks/{task_id}").status_code == 404


def test_validation_and_not_found_statuses(client):
    assert client.post("/api/v1/tasks", json={"title": "   "}).status_code == 422
    assert client.post("/api/v1/tasks", json={"title": "x", "tags": ["Bug", "bug"]}).status_code == 422
    assert client.get("/api/v1/tasks/999999").status_code == 404
    assert client.delete("/api/v1/tasks/999999").status_code == 404
    assert client.post("/api/v1/tasks", data="{", content_type="application/json").status_code == 400
    assert client.post("/api/v1/tasks", json={"title": "x"}, content_type="text/plain").status_code == 415
    assert client.post("/api/v1/health").status_code == 405


def test_mutation_body_and_null_field_contract(client):
    for method, path in [
        ("post", "/api/v1/tasks"),
        ("put", "/api/v1/tasks/101"),
        ("put", "/api/v1/tasks/101/state"),
    ]:
        missing = getattr(client, method)(path)
        assert missing.status_code == 400
        assert missing.content_type == "application/problem+json"

        unsupported = getattr(client, method)(path, data="{}", content_type="text/plain")
        assert unsupported.status_code == 415
        assert unsupported.content_type == "application/problem+json"

    for payload in [
        {"title": "Null description", "description": None},
        {"title": "Null tags", "tags": None},
        {"title": "Null element", "tags": [None]},
    ]:
        response = client.post("/api/v1/tasks", json=payload)
        assert response.status_code == 422
        assert response.content_type == "application/problem+json"


def test_invalid_workflow_state_is_rejected(client):
    created = client.post("/api/v1/tasks", json={"title": "State task"}).get_json()
    response = client.put(f"/api/v1/tasks/{created['id']}/state", json={"state": "Unknown"})
    assert response.status_code == 422


def test_problem_details_and_cors_contract(client):
    invalid = client.post("/api/v1/tasks", json={"title": "x", "tags": "not-an-array"})
    assert invalid.status_code == 422
    assert invalid.content_type == "application/problem+json"
    assert {"type", "title", "status", "detail"} <= set(invalid.get_json())

    missing = client.get("/api/v1/tasks/999999")
    assert missing.status_code == 404
    assert missing.content_type == "application/problem+json"

    allowed = client.get("/api/v1/health", headers={"Origin": "http://localhost:3000"})
    assert allowed.headers["Access-Control-Allow-Origin"] == "http://localhost:3000"
    denied = client.get("/api/v1/health", headers={"Origin": "http://evil.example"})
    assert "Access-Control-Allow-Origin" not in denied.headers

    preflight = client.options("/api/v1/tasks", headers={
        "Origin": "http://localhost:3000",
        "Access-Control-Request-Method": "POST",
    })
    assert preflight.status_code == 200
    assert preflight.headers["Access-Control-Allow-Origin"] == "http://localhost:3000"
