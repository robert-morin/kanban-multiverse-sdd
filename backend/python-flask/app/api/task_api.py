from __future__ import annotations

from flask import Blueprint, jsonify, request

from app.config import APP_VERSION, FRAMEWORK_NAME, FRAMEWORK_VERSION
from app.domain.task import Task
from app.domain.technology_metadata import TechnologyMetadata
from app.service.task_service import TaskService

bp = Blueprint("task_api", __name__)


def register_routes(app, task_service: TaskService) -> None:
    def json_object():
        if not request.is_json:
            return None, (jsonify({"error": "JSON request body is required"}), 415)
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return None, (jsonify({"error": "JSON object is required"}), 400)
        return data, None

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
        except ValueError:
            return jsonify({"error": "Task not found"}), 404

    @app.route("/api/v1/tasks", methods=["POST"]) 
    def create_task():
        data, error = json_object()
        if error:
            return error
        title = data.get("title", "")
        description = data.get("description", "")
        tags = data.get("tags", [])
        try:
            created = task_service.create_task(title, description, tags)
            return jsonify(created.to_dict()), 201
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 422

    @app.route("/api/v1/tasks/<int:task_id>", methods=["PUT"]) 
    def update_task(task_id: int):
        data, error = json_object()
        if error:
            return error
        title = data.get("title", "")
        description = data.get("description", "")
        state = data.get("state", "To Do")
        tags = data.get("tags", [])
        try:
            updated = task_service.update_task(task_id, title, description, state, tags)
            return jsonify(updated.to_dict())
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 404 if "Task not found" in str(exc) else 422

    @app.route("/api/v1/tasks/<int:task_id>", methods=["DELETE"]) 
    def delete_task(task_id: int):
        success = task_service.delete_task(task_id)
        if not success:
            return jsonify({"error": "Task not found"}), 404
        return "", 204

    @app.route("/api/v1/tasks/<int:task_id>/state", methods=["PUT"])
    def move_task(task_id: int):
        data, error = json_object()
        if error:
            return error
        try:
            moved = task_service.move_task(task_id, data["state"])
            return jsonify(moved.to_dict())
        except KeyError:
            return jsonify({"error": "State is required"}), 422
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 404 if "Task not found" in str(exc) else 422
