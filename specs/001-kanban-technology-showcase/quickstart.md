# Quickstart Validation Guide

This guide validates the local kanban showcase after implementation. It intentionally tests the same behavior through all four frontend/backend pairings.

## Prerequisites

- Docker Desktop with Linux containers enabled.
- Node.js 24 LTS and npm for frontend development.
- Java 21 and Maven or the Maven wrapper for Spring Boot development.
- Python 3.13 and `pytest` for Flask and contract tests.
- Playwright browsers installed for the E2E suite.

The supported ports and exact startup commands must be documented in the root README and each variant README. Use environment variables for `BACKEND_BASE_URL`, `FRONTEND_BASE_URL`, `ALLOWED_ORIGINS`, and frontend framework/application metadata rather than hard-coding pairing-specific client logic. Backend framework/application metadata must come from `GET /api/v1/metadata`.

## Contract validation

1. Start the Spring Boot backend from `backend/java-spring-boot`.
2. Run `pytest tests/contract --backend-url http://localhost:<spring-port>`.
3. Stop it, start Flask from `backend/python-flask`, and run the same command with the Flask port.
4. Confirm that both runs pass seed parity from [contracts/seed-tasks.json](../../../contracts/seed-tasks.json), CRUD, movement, validation, tag, timestamp, metadata, not-found, method-not-allowed, and deletion cases defined by [openapi.yaml](contracts/openapi.yaml).

Expected result: both backend implementations pass the same HTTP assertions and return the same resource fields, status semantics, and problem-details shape.

## Frontend component validation

From each frontend directory, run its documented install, typecheck, lint, unit, and production build commands. Confirm coverage for:

- board/list representation of the same tasks;
- board updated-date ordering and list normalized-title ordering;
- modal create, edit, cancel, read-only fields, validation, tags, and delete confirmation;
- loading, saving, empty, and backend-failure states;
- keyboard movement alternative and focus behavior.

## Four pairing validation

Run the pairing runner four times, or use its matrix mode, setting the frontend and backend URLs for:

1. React + Spring Boot
2. React + Flask
3. Vue + Spring Boot
4. Vue + Flask

For each pairing, use both a desktop viewport of at least `1280x720` and a mobile viewport of at least `375x667`. The script must:

1. Verify the five canonical seed tasks and the displayed frontend/backend versions.
2. Create a valid task in `To Do`.
3. Reject a whitespace-only title and over-limit title/description.
4. Edit title, description, state, and tags in the shared modal.
5. Move a task by pointer drag-and-drop and by the accessible non-drag control.
6. Move a task from `Done` back to an earlier state.
7. Switch between board and list views and verify identity, fields, and ordering.
8. Cancel an edit and verify saved data is unchanged.
9. Cancel deletion, then confirm deletion.
10. Simulate an unavailable backend and verify an actionable error without discarding unsaved modal input.
11. Run an automated accessibility scan and assert no critical violations.

Expected result: all four pairings complete the workflow with equivalent terminology, outcomes, error handling, and responsive behavior.

The pairing runner reads `tests/e2e/pairing-matrix.json`. For each entry it starts a fresh backend and polls `GET /api/v1/health`. A `503` response with `{"status":"not_ready"}` is retried until seed initialization completes; a `200` response with `{"status":"ok"}` permits testing. A `500` response, malformed health response, connection error, or 60-second timeout is a startup failure with actionable diagnostics. The runner then starts the frontend with `BACKEND_BASE_URL`, `ALLOWED_ORIGINS`, and frontend metadata environment variables, waits for `GET /` to return `200`, confirms the application shell loads in a browser and completes its initial backend health request, runs Playwright, captures process logs under `test-results/<pairing>/`, and cleans up child processes or containers in a `finally` path. Port collisions and startup failures must produce actionable diagnostics.

Runner interface:

- `scripts/run-pairing-tests.ps1 -Pairing <name>` runs one matrix entry.
- `scripts/run-pairing-tests.ps1 -All` runs all four entries and prints a result summary.
- Exit code `0` means all requested stages pass; nonzero means startup, readiness, smoke, or browser validation failed.
- Readiness timeout is 60 seconds per process. `-KeepProcesses` is available for local debugging only.

Local CORS must allow only the configured frontend origin or origins supplied through `ALLOWED_ORIGINS`; direct cross-origin backend checks must verify a configured origin succeeds. During Vite development, use same-origin `/api` requests through `VITE_PROXY_TARGET`, so the browser does not need a CORS rule for a changing LAN address.

For a LAN smoke check, start the backend and Vite frontend, then run:

```powershell
.\tests\e2e\lan-proxy-smoke.ps1 -FrontendUrl http://<current-lan-address>:3000/
```

The check loads the frontend shell and requests `/api/v1/health` through the frontend origin. A successful response verifies that the browser-facing URL does not contain a fixed backend IP; the Vite proxy owns the backend target.

Run semantic contract validation before backend implementation is considered complete:

```powershell
npx @redocly/cli lint specs/001-kanban-technology-showcase/contracts/openapi.yaml
```

For the backend performance smoke check, warm each operation once, perform three timed measurements, and require the maximum to remain below `1,000 ms`. Exclude dependency installation, compilation, Docker image creation, and cold container startup.

## Docker validation

For each of the four variant directories:

1. Run `docker build` using that directory's Dockerfile.
2. Start the image with its documented port and configuration.
3. Wait for the documented readiness endpoint or HTTP response.
4. Run one contract or UI smoke request.
5. Stop and remove the container.

Expected result: every Dockerfile builds and starts only its own variant without relying on another variant's image or container definition.

## Success gate

The feature is ready only when the checks above pass, the canonical seed remains exact after every fresh backend startup, all four pairings work, the maximum of three measurements for each backend smoke operation stays below the 1,000 millisecond threshold on a warm local process, frontend readiness stays below 60 seconds and includes a successful initial backend health request, and the relevant documentation matches the actual commands, ports, versions, CORS configuration, and configuration.
