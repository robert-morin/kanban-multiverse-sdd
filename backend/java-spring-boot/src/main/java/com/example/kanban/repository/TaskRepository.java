package com.example.kanban.repository;

import com.example.kanban.domain.Task;

import java.util.List;
import java.util.Optional;

public interface TaskRepository {
    Task save(Task task);
    Optional<Task> findById(long id);
    List<Task> findAll();
    boolean deleteById(long id);
    long count();
}
