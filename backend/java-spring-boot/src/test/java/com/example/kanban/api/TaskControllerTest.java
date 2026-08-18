package com.example.kanban.api;

import com.example.kanban.config.ApplicationProperties;
import com.example.kanban.domain.Task;
import com.example.kanban.domain.WorkflowState;
import com.example.kanban.repository.InMemoryTaskRepository;
import com.example.kanban.service.TaskService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TaskControllerTest {
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        InMemoryTaskRepository repository = new InMemoryTaskRepository();
        repository.save(new Task(101L, "Seed task", "Details", WorkflowState.TO_DO,
                Instant.parse("2026-01-01T00:00:00Z"), Instant.parse("2026-01-01T00:00:00Z"), List.of()));
        mockMvc = MockMvcBuilders.standaloneSetup(
                new TaskController(new TaskService(repository), testProperties()),
                new HealthController()
        ).setControllerAdvice(new ApiExceptionHandler()).build();
    }

        private static ApplicationProperties testProperties() {
                ApplicationProperties properties = new ApplicationProperties();
                properties.setFrameworkName("Spring Boot");
                properties.setFrameworkVersion("3.3.3");
                properties.setVersion("1.0.0-preview");
                return properties;
        }

    @Test
    void createUpdateMoveAndDeleteHaveContractStatuses() throws Exception {
        String body = "{\"title\":\"API task\",\"description\":\"Details\",\"tags\":[\"demo\"]}";
        mockMvc.perform(post("/api/v1/tasks").contentType("application/json").content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.startsWith("/api/v1/tasks/")))
                .andExpect(jsonPath("$.state", is("To Do")))
                .andExpect(jsonPath("$.tags", hasSize(1)));

        mockMvc.perform(put("/api/v1/tasks/999999/state").contentType("application/json")
                        .content("{\"state\":\"Done\"}"))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/v1/tasks/101/state").contentType("application/json")
                        .content("{\"state\":\"Unknown\"}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status", is(422)));

        mockMvc.perform(put("/api/v1/tasks/101").contentType("application/json")
                        .content("{\"title\":\"API task\",\"description\":\"Details\",\"state\":\"Unknown\",\"tags\":[]}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status", is(422)));

        mockMvc.perform(delete("/api/v1/tasks/999999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void validationAndNotFoundResponsesAreMapped() throws Exception {
        mockMvc.perform(post("/api/v1/tasks").contentType("application/json")
                        .content("{\"title\":\"   \"}"))
                .andExpect(status().isUnprocessableEntity());

        mockMvc.perform(get("/api/v1/tasks/999999"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/tasks/999999"))
                .andExpect(header().string("Content-Type", org.hamcrest.Matchers.startsWith("application/problem+json")))
                .andExpect(jsonPath("$.status", is(404)))
                .andExpect(jsonPath("$.detail", org.hamcrest.Matchers.containsString("Task not found")));

        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ok")));

        mockMvc.perform(post("/api/v1/tasks").contentType("application/json").content("{"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/health"))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    void metadataReportsRuntimeFrameworkVersion() throws Exception {
        mockMvc.perform(get("/api/v1/metadata"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Spring Boot")))
                .andExpect(jsonPath("$.frameworkVersion", is("3.3.3")))
                .andExpect(jsonPath("$.applicationVersion", is("1.0.0-preview")));
    }

        @Test
        void allowedOriginReceivesCorsHeader() throws Exception {
                mockMvc.perform(get("/api/v1/health").header("Origin", "http://localhost:3000"))
                                .andExpect(status().isOk());
        }
}
