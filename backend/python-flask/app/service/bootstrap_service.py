from __future__ import annotations

import json
import os
from pathlib import Path

from app.domain.task import Task
from app.domain.workflow_state import WorkflowState
from app.repository.task_repository import TaskRepository
from app.service.task_service import TaskService


class BootstrapService:
    def __init__(self, repository: TaskRepository, service: TaskService) -> None:
        self.repository = repository
        self.service = service

    def load_seed_tasks(self) -> None:
        configured_path = os.getenv("SEED_TASKS_PATH")
        seed_candidates = []
        if configured_path:
            seed_candidates.append(Path(configured_path))
        try:
            seed_candidates.append(Path(__file__).resolve().parents[4] / "contracts" / "seed-tasks.json")
        except IndexError:
            pass
        seed_candidates.append(Path("/app/contracts/seed-tasks.json"))
        seed_path = next((candidate for candidate in seed_candidates if candidate.exists()), None)
        if seed_path is None:
            raise FileNotFoundError("Canonical seed fixture not found")

        with seed_path.open("r", encoding="utf-8") as handle:
            payload = json.load(handle)

        self.repository._tasks.clear()
        for item in payload["tasks"]:
            task = Task(
                id=item["id"],
                title=item["title"],
                description=item["description"],
                state=item["state"],
                created_at=item["createdAt"],
                updated_at=item["updatedAt"],
                tags=item.get("tags", []),
            )
            self.repository.save(task)
