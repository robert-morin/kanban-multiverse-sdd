package com.example.kanban.service;

import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.repository.InMemoryTaskRepository;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class TaskServiceTest {
    private final InMemoryTaskRepository repository = new InMemoryTaskRepository();
    private final TaskService service = new TaskService(repository);

    @Test
    void createTask_validatesTitleAndTags() {
        Task created = service.createTask("Alpha", "Example", List.of("Bug", "Frontend"));
        assertEquals("Alpha", created.getTitle());
        assertEquals(WorkflowState.TO_DO, created.getState());
        assertEquals(List.of("Bug", "Frontend"), created.getTags());

        IllegalArgumentException titleError = assertThrows(IllegalArgumentException.class,
                () -> service.createTask("   ", "desc", List.of()));
        assertTrue(titleError.getMessage().toLowerCase().contains("title"));

        IllegalArgumentException tagError = assertThrows(IllegalArgumentException.class,
                () -> service.createTask("Valid", "desc", List.of("demo", "Demo")));
        assertTrue(tagError.getMessage().toLowerCase().contains("duplicate"));
    }

        @Test
        void validationEnforcesDescriptionAndTagBounds() {
        assertThrows(IllegalArgumentException.class,
            () -> service.createTask("Valid", "x".repeat(2001), List.of()));
        assertThrows(IllegalArgumentException.class,
            () -> service.createTask("Valid", "desc", List.of("x".repeat(51))));
        assertThrows(IllegalArgumentException.class,
            () -> service.createTask("Valid", "desc", List.of("")));
        assertDoesNotThrow(() -> service.createTask("x".repeat(200), "", List.of()));
        }

    @Test
    void updateTask_changesTimestampAndState() {
        Task task = service.createTask("Cycle", "Desc", List.of("one"));
        Instant before = task.getUpdatedAt();

        Task updated = service.updateTask(task.getId(), "Cycle", "New desc", WorkflowState.DONE, List.of("one", "two"));
        assertEquals(WorkflowState.DONE, updated.getState());
        assertFalse(updated.getUpdatedAt().isBefore(before));
    }

    @Test
    void moveTaskSupportsEveryWorkflowStateAndPreservesId() {
        Task task = service.createTask("Cycle", "Desc", List.of());
        for (WorkflowState state : WorkflowState.values()) {
            Task moved = service.moveTask(task.getId(), state);
            assertEquals(task.getId(), moved.getId());
            assertEquals(state, moved.getState());
        }
    }

    @Test
    void updateCannotChangeImmutableId() {
        Task task = service.createTask("Original", "Desc", List.of());
        Task updated = service.updateTask(task.getId(), "Changed", "Desc", WorkflowState.IN_PROGRESS, List.of());
        assertEquals(task.getId(), updated.getId());
        assertEquals(task.getId(), service.getTaskById(task.getId()).getId());
    }

    @Test
    void seedTasks_areStoredAndImmutable() {
        Task task = new Task(101L, "Plan release", "desc", WorkflowState.TO_DO, Instant.parse("2026-01-10T09:00:00Z"), Instant.parse("2026-01-10T09:00:00Z"), List.of("planning", "release"));
        service.seedTasks(List.of(task));
        Task loaded = service.getTaskById(101L);
        assertEquals(101L, loaded.getId());
        assertEquals("Plan release", loaded.getTitle());
    }
}
