package com.example.kanban.api;

import com.example.kanban.domain.Task;
import com.example.kanban.config.ApplicationProperties;
import com.example.kanban.domain.WorkflowState;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.example.kanban.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;

@RestController
@RequestMapping("/api/v1")
public class TaskController {
    private final TaskService taskService;
    private final ApplicationProperties applicationProperties;

    @Autowired
    public TaskController(TaskService taskService, ApplicationProperties applicationProperties) {
        this.taskService = taskService;
        this.applicationProperties = applicationProperties;
    }

    public TaskController(TaskService taskService) {
        this(taskService, defaultProperties());
    }

    private static ApplicationProperties defaultProperties() {
        ApplicationProperties properties = new ApplicationProperties();
        properties.setFrameworkName("Spring Boot");
        properties.setFrameworkVersion("3.3.3");
        properties.setVersion("1.0.0-preview");
        return properties;
    }

    @GetMapping("/metadata")
    public ResponseEntity<com.example.kanban.domain.TechnologyMetadata> metadata() {
        return ResponseEntity.ok(new com.example.kanban.domain.TechnologyMetadata(
            applicationProperties.getFrameworkName(),
            applicationProperties.getFrameworkVersion(),
            applicationProperties.getVersion()));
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
    public ResponseEntity<?> getTask(@PathVariable long id) {
        try {
            return ResponseEntity.ok(taskService.getTaskById(id));
        } catch (IllegalArgumentException e) {
            return problem(404, "Not found", e.getMessage());
        }
    }

    @PostMapping("/tasks")
    public ResponseEntity<?> createTask(@RequestBody @Valid TaskCreateRequest request) {
        try {
            Task created = taskService.createTask(request.title(), request.description(), request.tags());
            return ResponseEntity.created(URI.create("/api/v1/tasks/" + created.getId())).body(created);
        } catch (IllegalArgumentException e) {
            return problem(422, "Validation failed", e.getMessage());
        }
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<?> updateTask(@PathVariable long id, @RequestBody @Valid TaskUpdateRequest request) {
        try {
            Task updated = taskService.updateTask(id, request.title(), request.description(), request.state(), request.tags());
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
                return e.getMessage().startsWith("Task not found")
                    ? problem(404, "Not found", e.getMessage())
                    : problem(422, "Validation failed", e.getMessage());
        }
    }

    @PutMapping("/tasks/{id}/state")
    public ResponseEntity<?> moveTask(@PathVariable long id, @RequestBody @Valid TaskStateUpdateRequest request) {
        try {
            return ResponseEntity.ok(taskService.moveTask(id, request.state()));
        } catch (IllegalArgumentException e) {
            return problem(404, "Not found", e.getMessage());
        }
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable long id) {
        boolean deleted = taskService.deleteTask(id);
        if (!deleted) {
            return problem(404, "Not found", "Task not found: " + id);
        }
        return ResponseEntity.noContent().build();
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public static class TaskCreateRequest {
        @NotBlank @Size(max = 200)
        private String title;
        @Size(max = 2000)
        private String description = "";
        private List<@Size(min = 1, max = 50) String> tags = List.of();

        public String title() { return title; }
        public String description() { return description; }
        public List<String> tags() { return tags; }
        public void setTitle(String title) { this.title = title; }
        @JsonSetter(nulls = Nulls.FAIL)
        public void setDescription(String description) { this.description = description; }
        @JsonSetter(nulls = Nulls.FAIL)
        public void setTags(List<String> tags) { this.tags = tags; }
        @JsonAnySetter
        public void rejectUnknown(String name, Object value) { throw new IllegalArgumentException("Unknown field: " + name); }
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public static class TaskUpdateRequest {
        @NotBlank @Size(max = 200)
        private String title;
        @NotNull @Size(max = 2000)
        private String description;
        @NotNull
        private WorkflowState state;
        @NotNull
        private List<@Size(min = 1, max = 50) String> tags;

        public String title() { return title; }
        public String description() { return description; }
        public WorkflowState state() { return state; }
        public List<String> tags() { return tags; }
        public void setTitle(String title) { this.title = title; }
        public void setDescription(String description) { this.description = description; }
        public void setState(WorkflowState state) { this.state = state; }
        public void setTags(List<String> tags) { this.tags = tags; }
        @JsonAnySetter
        public void rejectUnknown(String name, Object value) { throw new IllegalArgumentException("Unknown field: " + name); }
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record TaskStateUpdateRequest(@NotNull WorkflowState state) {}

    private ResponseEntity<ProblemDetails> problem(int status, String title, String detail) {
        return ResponseEntity.status(status)
                .contentType(MediaType.valueOf("application/problem+json"))
                .body(new ProblemDetails("about:blank", title, status, detail));
    }
}
