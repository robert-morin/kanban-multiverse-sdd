package com.example.kanban.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum WorkflowState {
    TO_DO("To Do"),
    IN_PROGRESS("In Progress"),
    DONE("Done");

    private final String displayName;

    WorkflowState(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    @JsonCreator
    public static WorkflowState fromDisplayName(String value) {
        for (WorkflowState state : values()) {
            if (state.displayName.equals(value)) {
                return state;
            }
        }
        throw new IllegalArgumentException("Invalid workflow state: " + value);
    }
}
