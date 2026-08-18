package com.example.kanban.service;

import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.repository.TaskRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BootstrapService {
    private final TaskRepository taskRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public BootstrapService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void loadSeedTasks() {
        try (InputStream inputStream = getClass().getResourceAsStream("/seed-tasks.json")) {
            if (inputStream == null) {
                throw new IllegalStateException("Seed fixture not found");
            }
            SeedDocument doc = objectMapper.readValue(inputStream, SeedDocument.class);
            List<Task> seeded = doc.tasks().stream().map(task -> new Task(
                    task.id(),
                    task.title(),
                    task.description(),
                    WorkflowState.valueOf(task.state().replace(" ", "_").toUpperCase()),
                    Instant.parse(task.createdAt()),
                    Instant.parse(task.updatedAt()),
                    task.tags() == null ? new ArrayList<>() : new ArrayList<>(task.tags())
            )).collect(Collectors.toList());
            taskRepository.findAll().forEach(task -> taskRepository.deleteById(task.getId()));
            seeded.forEach(taskRepository::save);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to load seed tasks", e);
        }
    }

    public record SeedTask(long id, String title, String description, String state, String createdAt, String updatedAt, List<String> tags) {}
    public record SeedDocument(List<SeedTask> tasks) {}
}
