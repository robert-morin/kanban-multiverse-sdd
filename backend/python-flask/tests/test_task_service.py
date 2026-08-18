from datetime import datetime

import pytest

from app.domain.workflow_state import WorkflowState


def test_create_validates_fields_and_defaults(service):
    created = service.create_task("Alpha", "Description", ["Bug", "Frontend"])
    assert created.title == "Alpha"
    assert created.state == WorkflowState.TO_DO.value
    assert created.tags == ["Bug", "Frontend"]

    with pytest.raises(ValueError, match="Title"):
        service.create_task("   ")
    with pytest.raises(ValueError, match="2000"):
        service.create_task("Valid", "x" * 2001)
    with pytest.raises(ValueError, match="50"):
        service.create_task("Valid", tags=["x" * 51])
    with pytest.raises(ValueError, match="Duplicate"):
        service.create_task("Valid", tags=["demo", "Demo"])
    with pytest.raises(ValueError, match="Description.*null"):
        service.create_task("Valid", None)
    with pytest.raises(ValueError, match="Tags.*null"):
        service.create_task("Valid", tags=None)
    with pytest.raises(ValueError, match="Tag.*null"):
        service.create_task("Valid", tags=[None])


def test_mutation_validation_rejects_null_values(service):
    task = service.create_task("Mutable")

    with pytest.raises(ValueError, match="Description.*null"):
        service.update_task(task.id, "Mutable", None, WorkflowState.TO_DO.value, [])
    with pytest.raises(ValueError, match="Tags.*null"):
        service.update_task(task.id, "Mutable", "details", WorkflowState.TO_DO.value, None)
    with pytest.raises(ValueError, match="Tag.*null"):
        service.update_task(task.id, "Mutable", "details", WorkflowState.TO_DO.value, [None])


def test_state_transitions_update_timestamp_and_preserve_id(service):
    task = service.create_task("Cycle")
    before = datetime.fromisoformat(task.updated_at.replace("Z", "+00:00"))

    for state in WorkflowState:
        moved = service.move_task(task.id, state.value)
        assert moved.id == task.id
        assert moved.state == state.value

    assert datetime.fromisoformat(moved.updated_at.replace("Z", "+00:00")) >= before


def test_seed_initialization_and_delete(service):
    tasks = {task.id: task for task in service.get_all_tasks()}
    assert set(tasks) == {101, 205, 309, 412, 518}
    assert tasks[101].title == "Plan release"
    assert service.delete_task(101) is True
    assert service.repository.find_by_id(101) is None
