package com.example.kanban.integration;

import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.repository.InMemoryTaskRepository;
import com.example.kanban.service.BootstrapService;
import com.example.kanban.service.TaskService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SeedParityTest {
    @Test
    void loadedSeedMatchesCanonicalFixtureFieldByField() throws Exception {
        InMemoryTaskRepository repository = new InMemoryTaskRepository();
        new BootstrapService(repository).loadSeedTasks();
        Map<Long, Task> actual = repository.findAll().stream()
                .collect(Collectors.toMap(Task::getId, Function.identity()));

        ObjectMapper mapper = new ObjectMapper();
        try (InputStream fixture = getClass().getResourceAsStream("/seed-tasks.json")) {
            JsonNode expected = mapper.readTree(fixture).get("tasks");
            assertEquals(expected.size(), actual.size());
            for (JsonNode item : expected) {
                Task task = actual.get(item.get("id").asLong());
                assertEquals(item.get("title").asText(), task.getTitle());
                assertEquals(item.get("description").asText(), task.getDescription());
                assertEquals(WorkflowState.fromDisplayName(item.get("state").asText()), task.getState());
                assertEquals(item.get("createdAt").asText(), task.getCreatedAt().toString().replace("Z", ".000Z"));
                assertEquals(item.get("updatedAt").asText(), task.getUpdatedAt().toString().replace("Z", ".000Z"));
                assertEquals(mapper.convertValue(item.get("tags"), java.util.List.class), task.getTags());
            }
        }
    }
}
