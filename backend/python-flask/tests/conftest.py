import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
BACKEND_ROOT = ROOT / "backend" / "python-flask"
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.api.task_api import register_routes
from app.repository.task_repository import TaskRepository
from app.service.bootstrap_service import BootstrapService
from app.service.task_service import TaskService


@pytest.fixture
def service():
    repository = TaskRepository()
    task_service = TaskService(repository)
    BootstrapService(repository, task_service).load_seed_tasks()
    return task_service


@pytest.fixture
def client(service):
    from flask import Flask

    app = Flask(__name__)
    app.config["ALLOWED_ORIGINS"] = "http://localhost:3000,http://localhost:3001"
    register_routes(app, service)
    app.config.update(TESTING=True)
    return app.test_client()
