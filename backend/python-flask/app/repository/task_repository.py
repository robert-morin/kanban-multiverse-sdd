from __future__ import annotations

from typing import Dict, List, Optional

from app.domain.task import Task


class TaskRepository:
    def __init__(self) -> None:
        self._tasks: Dict[int, Task] = {}

    def save(self, task: Task) -> Task:
        self._tasks[task.id] = task
        return task

    def find_by_id(self, task_id: int) -> Optional[Task]:
        return self._tasks.get(task_id)

    def find_all(self) -> List[Task]:
        return list(self._tasks.values())

    def delete_by_id(self, task_id: int) -> bool:
        if task_id in self._tasks:
            del self._tasks[task_id]
            return True
        return False

    def count(self) -> int:
        return len(self._tasks)
