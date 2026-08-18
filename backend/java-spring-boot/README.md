# Spring Boot backend

This directory is the Java Spring Boot variant for the Kanban Multiverse showcase.

## Requirements

- Java 21+
- Maven 3.9+

## Local run

```bash
cd backend/java-spring-boot
mvn spring-boot:run
```

The application runs on http://localhost:8080 by default.

## Configuration

The backend accepts local frontend origins through the `ALLOWED_ORIGINS` environment variable. Example:

```bash
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001 mvn spring-boot:run
```

## Notes

- This variant is intended for local showcase use only.
- The in-memory store resets from the canonical seed fixture on each startup.
- Frontends may connect to this backend through the shared `/api/v1` contract.
