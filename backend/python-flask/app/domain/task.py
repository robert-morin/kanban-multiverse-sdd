from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import List, Optional


@dataclass
class Task:
    id: int
    title: str
    description: str = ""
    state: str = "To Do"
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    tags: List[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.description is None:
            self.description = ""
        if self.created_at is None:
            self.created_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        if self.updated_at is None:
            self.updated_at = self.created_at
        if self.tags is None:
            self.tags = []

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "state": self.state,
            "createdAt": self.created_at,
            "updatedAt": self.updated_at,
            "tags": self.tags,
        }
