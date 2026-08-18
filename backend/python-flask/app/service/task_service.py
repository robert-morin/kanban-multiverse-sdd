from __future__ import annotations

import random
from typing import List, Optional

from app.domain.task import Task
from app.domain.workflow_state import WorkflowState
from app.repository.task_repository import TaskRepository


_UNSET = object()


class TaskService:
    def __init__(self, repository: TaskRepository) -> None:
        self.repository = repository

    def get_all_tasks(self) -> List[Task]:
        return self.repository.find_all()

    def get_task_by_id(self, task_id: int) -> Task:
        task = self.repository.find_by_id(task_id)
        if task is None:
            raise ValueError(f"Task not found: {task_id}")
        return task

    def create_task(self, title: str, description: str = "", tags: Optional[List[str]] | object = _UNSET) -> Task:
        self.validate_title(title)
        self.validate_description(description)
        normalized_tags = [] if tags is _UNSET else self.normalize_tags(tags)
        task_id = self.generate_unique_id()
        now = self._utc_now_iso()
        task = Task(
            id=task_id,
            title=title.strip(),
            description=description,
            state=WorkflowState.TO_DO.value,
            created_at=now,
            updated_at=now,
            tags=normalized_tags,
        )
        return self.repository.save(task)

    def update_task(self, task_id: int, title: str, description: str, state: str, tags: Optional[List[str]] = None) -> Task:
        task = self.repository.find_by_id(task_id)
        if task is None:
            raise ValueError(f"Task not found: {task_id}")
        self.validate_title(title)
        self.validate_description(description)
        self.validate_state(state)
        normalized_tags = self.normalize_tags(tags)
        task.title = title.strip()
        task.description = description
        task.state = state
        task.tags = normalized_tags
        task.updated_at = self._utc_now_iso()
        return self.repository.save(task)

    def move_task(self, task_id: int, state: str) -> Task:
        task = self.repository.find_by_id(task_id)
        if task is None:
            raise ValueError(f"Task not found: {task_id}")
        self.validate_state(state)
        task.state = state
        task.updated_at = self._utc_now_iso()
        return self.repository.save(task)

    def delete_task(self, task_id: int) -> bool:
        return self.repository.delete_by_id(task_id)

    def seed_tasks(self, tasks: List[Task]) -> None:
        for task in tasks:
            self.repository.save(task)

    @staticmethod
    def validate_title(title: str) -> None:
        if title is None or not isinstance(title, str) or not title.strip():
            raise ValueError("Title is required")
        if len(title.strip()) > 200:
            raise ValueError("Title must be 1-200 characters")

    @staticmethod
    def validate_description(description: str) -> None:
        if description is None:
            raise ValueError("Description must not be null")
        if not isinstance(description, str):
            raise ValueError("Description must be a string")
        if len(description) > 2000:
            raise ValueError("Description must be at most 2000 characters")

    @staticmethod
    def validate_state(state: str) -> None:
        if not isinstance(state, str):
            raise ValueError("State must be a string")
        if state not in {WorkflowState.TO_DO.value, WorkflowState.IN_PROGRESS.value, WorkflowState.DONE.value}:
            raise ValueError("Invalid workflow state")

    @staticmethod
    def normalize_tags(tags: List[str]) -> List[str]:
        if tags is None:
            raise ValueError("Tags must not be null")
        if not isinstance(tags, list):
            raise ValueError("Tags must be an array of strings")
        normalized: List[str] = []
        seen = set()
        for tag in tags:
            if tag is None:
                raise ValueError("Tag must not be null")
            if not isinstance(tag, str):
                raise ValueError("Tags must be an array of strings")
            trimmed = tag.strip()
            if not trimmed:
                raise ValueError("Tag cannot be empty")
            if len(trimmed) > 50:
                raise ValueError("Tag cannot exceed 50 characters")
            key = trimmed.casefold()
            if key in seen:
                raise ValueError("Duplicate tags are not allowed")
            seen.add(key)
            normalized.append(trimmed)
        return normalized

    def generate_unique_id(self) -> int:
        for _ in range(100):
            candidate = 100 + random.randint(0, 900000)
            if self.repository.find_by_id(candidate) is None:
                return candidate
        raise RuntimeError("Unable to generate unique task ID")

    @staticmethod
    def _utc_now_iso() -> str:
        from datetime import datetime, timezone
        return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"

