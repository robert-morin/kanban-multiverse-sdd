from __future__ import annotations

from flask import Blueprint, jsonify, request

from app.config import APP_VERSION, FRAMEWORK_NAME, FRAMEWORK_VERSION
from app.domain.task import Task
from app.domain.technology_metadata import TechnologyMetadata
from app.service.task_service import TaskService

bp = Blueprint("task_api", __name__)


def problem(status: int, title: str, detail: str):
    response = jsonify({
        "type": "about:blank",
        "title": title,
        "status": status,
        "detail": detail,
    })
    response.status_code = status
    response.content_type = "application/problem+json"
    return response


def register_routes(app, task_service: TaskService) -> None:
    def json_object():
        if not request.is_json:
            return None, problem(415, "Unsupported media type", "Requests must use application/json.")
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return None, problem(400, "Malformed request", "Request body must be a JSON object.")
        return data, None

    def validate_create(data):
        unknown = set(data) - {"title", "description", "tags"}
        if unknown:
            return problem(400, "Malformed request", f"Unknown fields: {', '.join(sorted(unknown))}.")
        if "title" in data and data["title"] is None:
            return problem(422, "Validation failed", "title must not be null.")
        if ("description" in data and data["description"] is None) or ("tags" in data and data["tags"] is None):
            return problem(422, "Validation failed", "description and tags must not be null.")
        if not isinstance(data.get("title"), str):
            return problem(422, "Validation failed", "title must be a string.")
        if "description" in data and not isinstance(data["description"], str):
            return problem(422, "Validation failed", "description must be a string.")
        if "tags" in data and (not isinstance(data["tags"], list) or not all(isinstance(tag, str) for tag in data["tags"])):
            return problem(422, "Validation failed", "tags must be an array of strings.")
        return None

    def validate_update(data, require_state=True):
        required = {"title", "description", "tags"} | ({"state"} if require_state else set())
        unknown = set(data) - required
        if unknown:
            return problem(400, "Malformed request", f"Unknown fields: {', '.join(sorted(unknown))}.")
        if not required.issubset(data):
            return problem(400, "Malformed request", "Required mutation fields are missing.")
        if any(data[field] is None for field in required):
            return problem(422, "Validation failed", "Mutation fields must not be null.")
        if not isinstance(data["title"], str) or not isinstance(data["description"], str):
            return problem(422, "Validation failed", "title and description must be strings.")
        if not isinstance(data["tags"], list) or not all(isinstance(tag, str) for tag in data["tags"]):
            return problem(422, "Validation failed", "tags must be an array of strings.")
        if require_state and not isinstance(data["state"], str):
            return problem(422, "Validation failed", "state must be a string.")
        return None

    @app.after_request
    def add_cors_headers(response):
        origin = request.headers.get("Origin")
        allowed = {value.strip() for value in app.config.get("ALLOWED_ORIGINS", "").split(",")}
        if origin in allowed:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Vary"] = "Origin"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Accept"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        return response

    @app.route("/api/v1/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok"})

    @app.route("/api/v1/metadata", methods=["GET"])
    def metadata():
        metadata = TechnologyMetadata(FRAMEWORK_NAME, FRAMEWORK_VERSION, APP_VERSION)
        return jsonify(metadata.to_dict())

    @app.route("/api/v1/board", methods=["GET"])
    def board():
        return jsonify({
            "states": ["To Do", "In Progress", "Done"],
            "tasks": [task.to_dict() for task in task_service.get_all_tasks()],
        })

    @app.route("/api/v1/tasks", methods=["GET"]) 
    def list_tasks():
        return jsonify([task.to_dict() for task in task_service.get_all_tasks()])

    @app.route("/api/v1/tasks/<int:task_id>", methods=["GET"]) 
    def get_task(task_id: int):
        try:
            return jsonify(task_service.get_task_by_id(task_id).to_dict())
        except ValueError as exc:
            return problem(404, "Not found", str(exc))

    @app.route("/api/v1/tasks", methods=["POST"]) 
    def create_task():
        data, error = json_object()
        if error:
            return error
        validation_error = validate_create(data)
        if validation_error:
            return validation_error
        title = data.get("title", "")
        description = data.get("description", "")
        tags = data.get("tags", [])
        try:
            created = task_service.create_task(title, description, tags)
            return jsonify(created.to_dict()), 201
        except ValueError as exc:
            return problem(422, "Validation failed", str(exc))

    @app.route("/api/v1/tasks/<int:task_id>", methods=["PUT"]) 
    def update_task(task_id: int):
        data, error = json_object()
        if error:
            return error
        validation_error = validate_update(data)
        if validation_error:
            return validation_error
        title = data.get("title", "")
        description = data.get("description", "")
        state = data.get("state", "To Do")
        tags = data.get("tags", [])
        try:
            updated = task_service.update_task(task_id, title, description, state, tags)
            return jsonify(updated.to_dict())
        except ValueError as exc:
            return problem(404, "Not found", str(exc)) if "Task not found" in str(exc) else problem(422, "Validation failed", str(exc))

    @app.route("/api/v1/tasks/<int:task_id>", methods=["DELETE"]) 
    def delete_task(task_id: int):
        success = task_service.delete_task(task_id)
        if not success:
            return problem(404, "Not found", f"Task not found: {task_id}")
        return "", 204

    @app.route("/api/v1/tasks/<int:task_id>/state", methods=["PUT"])
    def move_task(task_id: int):
        data, error = json_object()
        if error:
            return error
        if set(data) - {"state"}:
            return problem(400, "Malformed request", "Only the state field is allowed.")
        if "state" not in data:
            validation_error = problem(422, "Validation failed", "state is required.")
        elif data["state"] is None:
            validation_error = problem(422, "Validation failed", "state must not be null.")
        elif not isinstance(data["state"], str):
            validation_error = problem(422, "Validation failed", "state must be a string.")
        else:
            validation_error = None
        if validation_error:
            return validation_error
        try:
            moved = task_service.move_task(task_id, data["state"])
            return jsonify(moved.to_dict())
        except KeyError:
            return jsonify({"error": "State is required"}), 422
        except ValueError as exc:
            return problem(404, "Not found", str(exc)) if "Task not found" in str(exc) else problem(422, "Validation failed", str(exc))

    @app.errorhandler(404)
    def not_found(error):
        return problem(404, "Not found", "The requested resource was not found.")

    @app.errorhandler(405)
    def method_not_allowed(error):
        return problem(405, "Method not allowed", "The HTTP method is not supported for this resource.")
