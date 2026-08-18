package com.example.kanban.domain;

public class TechnologyMetadata {
    private final String name;
    private final String frameworkVersion;
    private final String applicationVersion;

    public TechnologyMetadata(String name, String frameworkVersion, String applicationVersion) {
        this.name = name;
        this.frameworkVersion = frameworkVersion;
        this.applicationVersion = applicationVersion;
    }

    public String getName() {
        return name;
    }

    public String getFrameworkVersion() {
        return frameworkVersion;
    }

    public String getApplicationVersion() {
        return applicationVersion;
    }
}
