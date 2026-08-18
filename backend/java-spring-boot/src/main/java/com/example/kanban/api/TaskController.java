package com.example.kanban.api;

import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class TaskController {
    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/metadata")
    public ResponseEntity<Map<String, String>> metadata() {
        return ResponseEntity.ok(Map.of(
                "name", "Spring Boot",
                "frameworkVersion", "4.1.0",
                "applicationVersion", "1.0.0-preview"
        ));
    }

    @GetMapping("/board")
    public ResponseEntity<Map<String, Object>> board() {
        return ResponseEntity.ok(Map.of(
                "states", List.of("To Do", "In Progress", "Done"),
                "tasks", taskService.getAllTasks()
        ));
    }

    @GetMapping("/tasks")
    public List<Task> listTasks() {
        return taskService.getAllTasks();
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<Task> getTask(@PathVariable long id) {
        try {
            return ResponseEntity.ok(taskService.getTaskById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/tasks")
    public ResponseEntity<Task> createTask(@RequestBody @Valid TaskCreateRequest request) {
        try {
            Task created = taskService.createTask(request.title(), request.description(), request.tags());
            return ResponseEntity.created(URI.create("/api/v1/tasks/" + created.getId())).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.unprocessableEntity().build();
        }
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable long id, @RequestBody @Valid TaskUpdateRequest request) {
        try {
            Task updated = taskService.updateTask(id, request.title(), request.description(), request.state(), request.tags());
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return e.getMessage().startsWith("Task not found")
                    ? ResponseEntity.notFound().build()
                    : ResponseEntity.unprocessableEntity().build();
        }
    }

    @PutMapping("/tasks/{id}/state")
    public ResponseEntity<Task> moveTask(@PathVariable long id, @RequestBody @Valid TaskStateUpdateRequest request) {
        try {
            return ResponseEntity.ok(taskService.moveTask(id, request.state()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable long id) {
        boolean deleted = taskService.deleteTask(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

    public record TaskCreateRequest(String title, String description, List<String> tags) {}

    public record TaskUpdateRequest(String title, String description, WorkflowState state, List<String> tags) {}

    public record TaskStateUpdateRequest(WorkflowState state) {}
}
