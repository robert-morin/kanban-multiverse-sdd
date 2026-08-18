package com.example.kanban.service;

import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Random;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final Random random = new Random();

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    public Task getTaskById(long id) {
        return taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found: " + id));
    }

    public Task createTask(String title, String description, List<String> tags) {
        validateTitle(title);
        validateDescription(description);
        List<String> normalizedTags = normalizeTags(tags);

        long id = generateUniqueId();
        Instant now = Instant.now();
        Task task = new Task(id, title.trim(), description == null ? "" : description, WorkflowState.TO_DO, now, now, normalizedTags);
        return taskRepository.save(task);
    }

    public Task updateTask(long id, String title, String description, WorkflowState state, List<String> tags) {
        Task existing = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found: " + id));
        validateTitle(title);
        validateDescription(description);
        List<String> normalizedTags = normalizeTags(tags);

        existing.setTitle(title.trim());
        existing.setDescription(description == null ? "" : description);
        existing.setState(state);
        existing.setTags(normalizedTags);
        existing.setUpdatedAt(nextUpdatedAt(existing.getUpdatedAt()));
        return taskRepository.save(existing);
    }

    public Task moveTask(long id, WorkflowState state) {
        Task existing = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found: " + id));
        existing.setState(state);
        existing.setUpdatedAt(nextUpdatedAt(existing.getUpdatedAt()));
        return taskRepository.save(existing);
    }

    public boolean deleteTask(long id) {
        return taskRepository.deleteById(id);
    }

    public void seedTasks(List<Task> tasks) {
        tasks.forEach(taskRepository::save);
    }

    private long generateUniqueId() {
        for (int i = 0; i < 100; i++) {
            long candidate = 100 + random.nextInt(900000);
            if (taskRepository.findById(candidate).isEmpty()) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate unique task ID");
    }

    private Instant nextUpdatedAt(Instant current) {
        Instant candidate = Instant.now();
        while (!candidate.isAfter(current)) {
            candidate = candidate.plusMillis(1);
        }
        return candidate;
    }

    public static void validateTitle(String title) {
        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Title is required");
        }
        if (title.trim().length() > 200) {
            throw new IllegalArgumentException("Title must be 1-200 characters");
        }
    }

    public static void validateDescription(String description) {
        if (description != null && description.length() > 2000) {
            throw new IllegalArgumentException("Description must be at most 2000 characters");
        }
    }

    public static List<String> normalizeTags(List<String> tags) {
        List<String> normalized = new ArrayList<>();
        if (tags == null) {
            return normalized;
        }
        HashSet<String> seen = new HashSet<>();
       
        for (String tag : tags) {
            if (tag == null) {
                continue;
            }
            String trimmed = tag.trim();
            if (trimmed.isEmpty()) {
                throw new IllegalArgumentException("Tag cannot be empty");
            }
            if (trimmed.length() > 50) {
                throw new IllegalArgumentException("Tag cannot exceed 50 characters");
            }
            String key = trimmed.toLowerCase(Locale.ROOT);
            if (!seen.add(key)) {
                throw new IllegalArgumentException("Duplicate tags are not allowed");
            }
            normalized.add(trimmed);
        }
        return normalized;
    }
}
