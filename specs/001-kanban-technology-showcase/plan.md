# Implementation Plan: Kanban Technology Showcase

**Branch**: `001-kanban-technology-showcase` | **Date**: 2026-08-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from [spec.md](spec.md)

## Summary

Build a local-only kanban application as four independently runnable technology variants: React and Vue TypeScript frontends, plus Java Spring Boot and Python Flask backends. Both backends use an in-memory store reset from the same five-task seed at startup and implement the same OpenAPI REST contract. Both frontends consume either backend, reuse presentation resources from `frontend/shared`, and expose identical board/list workflows, ordering, accessibility behavior, and technology/version metadata.

The implementation will establish the API contract and canonical fixture first, then implement backend parity, frontend parity, container packaging, and the four-pairing end-to-end test matrix.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript 5.9.x on Node.js 24 LTS for both frontends; Java 21 with Spring Boot 3.3.3; Python 3.13 with Flask 3.1.x

**Primary Dependencies**: Vite, React 19.x, Vue 3.x, Vitest, Testing Library, Playwright, axe-core, Spring Web/Validation, Flask, and pytest

**Storage**: In-memory backend store initialized from a shared canonical seed fixture at process startup; no database or browser-local persistence

**Testing**: Backend unit/API tests in JUnit and pytest; shared HTTP contract tests in pytest; frontend unit/component tests in Vitest; Playwright accessibility and four-pairing end-to-end tests; Docker build/readiness smoke tests

**Target Platform**: Local desktop, tablet, and mobile browsers; Linux containers runnable from Windows, macOS, or Linux with Docker

**Project Type**: Multi-variant local web application showcase

**Performance Goals**: A lightweight smoke check must verify that each backend's health, metadata, board, list, create, update, move, and delete requests complete in under 1 second individually on the local host, excluding Docker image build time. Frontend readiness must complete within 60 seconds; no production-scale throughput target.

**Constraints**: No hosted service, accounts, collaboration, database, browser-local source of truth, production/container orchestration such as Docker Compose or Kubernetes, server-side collection ordering, or frontend/backend-specific API branches; test-runner orchestration of local processes and containers is required; each variant must build and run independently

**Scale/Scope**: One local user, one board, exactly three fixed states, five seed tasks, four frontend/backend pairings, two views, and one shared edit modal

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Evidence / plan response |
|---|---|---|
| Quality by Default | PASS | Thin technology-specific adapters surround the same documented resource model; no shared runtime abstraction is introduced across languages. |
| Test-First Quality Gate | PASS | Contract tests, backend tests, frontend tests, accessibility checks, pairing E2E tests, and Docker smoke tests are planned before implementation completion. |
| Consistent User Experience | PASS | React and Vue share terminology, layout, CSS/design tokens, modal behavior, ordering rules, feedback states, and accessibility outcomes. |
| Readability and Documentation | PASS | OpenAPI, data model, per-variant run instructions, pairing configuration, and validation workflow are first-class artifacts. |
| Simplicity and Maintainability | PASS | In-memory storage, no database, no production orchestration, and a small resource-oriented API keep the local showcase bounded; local test-runner orchestration is limited to the required pairing matrix. |
| Accessibility and Responsive Design | PASS | Semantic controls, keyboard movement alternative, focus management, responsive board/list layouts, and desktop/mobile Playwright coverage are required. |

No constitution violations require a complexity exception.

## Project Structure

### Documentation (this feature)

```text
specs/001-kanban-technology-showcase/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── java-spring-boot/
│   ├── src/main/java/.../api/
│   ├── src/main/java/.../domain/
│   ├── src/main/java/.../service/
│   ├── src/main/resources/
│   ├── src/test/java/
│   ├── Dockerfile
│   └── README.md
└── python-flask/
    ├── app/api/
    ├── app/domain/
    ├── app/service/
    ├── tests/
    ├── Dockerfile
    └── README.md

frontend/
├── shared/
│   ├── styles/
│   ├── fixtures/              # Derived UI/order fixtures only
│   └── README.md
├── typescript-react/
│   ├── src/components/
│   ├── src/features/kanban/
│   ├── src/services/
│   ├── tests/
│   ├── Dockerfile
│   └── README.md
└── typescript-vue/
    ├── src/components/
    ├── src/features/kanban/
    ├── src/services/
    ├── tests/
    ├── Dockerfile
    └── README.md

tests/
├── contract/
│   ├── fixtures/              # Request-specific cases, not canonical seed copies
│   └── test_api_contract.py
├── e2e/
│   ├── fixtures/              # Playwright-only data derived from the canonical fixture
│   ├── pairing-matrix.json
│   ├── playwright.config.ts
│   └── kanban.spec.ts
└── docker/
    └── smoke.ps1

scripts/
├── run-pairing-tests.ps1
├── start-backend.ps1
└── start-frontend.ps1

contracts/
└── seed-tasks.json

README.md
```

**Structure Decision**: Use four isolated variant directories required by the showcase. The root `contracts/seed-tasks.json` is the only authoritative seed fixture. `tests/contract/fixtures` contains request-specific cases, `tests/e2e/fixtures` contains Playwright-only data derived from the canonical fixture, and `frontend/shared/fixtures` contains derived UI/order fixtures; none may maintain an independent seed copy. Share only technology-neutral presentation assets, canonical fixtures, documentation, and executable tests. Keep domain and transport implementations inside each backend, and keep API clients plus view state inside each frontend so the technology comparison remains genuine while behavior is verified through the contract.

## Implementation Sequence

1. Establish `contracts/openapi.yaml` and `contracts/seed-tasks.json`, including validation, error, metadata, timestamp, and ordering rules.
2. Implement the Spring Boot backend and its native tests; make the shared HTTP contract suite pass against it.
3. Implement the Flask backend against the same contract and canonical fixture; run the same contract suite against both backends.
4. Add `frontend/shared` styles, fixtures, metadata conventions, and ordering test cases.
5. Implement the React frontend and component/accessibility tests against each backend; use same-origin `/api` requests in development and a Vite proxy with a configurable `VITE_PROXY_TARGET` so the browser does not depend on a DHCP-assigned backend address.
6. Implement the Vue frontend and equivalent component/accessibility tests against each backend using the same relative API paths and configurable Vite proxy behavior.
7. Add independent Dockerfiles, readiness checks, runtime configuration, and per-variant documentation.
8. Add the executable pairing matrix, startup/readiness scripts, guaranteed cleanup, and Playwright coverage for all four frontend/backend combinations at desktop and mobile viewports.
9. Run the final requirement traceability, Docker, accessibility, documentation, and success-criteria gates.

Each step must leave its focused tests passing before the next step begins. Backend parity is an exit criterion before frontend pairing work starts. The pairing runner must start a fresh backend per matrix entry, allocate isolated ports, poll `GET /api/v1/health` with bounded retries, retry `503` responses containing `{"status":"not_ready"}` until seed initialization completes, treat `200` with `{"status":"ok"}` as ready, and report `500`, malformed responses, connection errors, or timeout as startup failures. It must pass runtime metadata configuration, capture logs, and clean up child processes and containers in a `finally` path. It must not depend on Docker Compose. Local CORS must allow only the configured frontend origins through `ALLOWED_ORIGINS`, including preflight and disallowed-origin behavior, and Flask must source the setting from its environment/configuration rather than hardcoding origins. Backend validation must reject missing, null, invalid, wrongly typed, and unknown mutation fields, including unknown fields on state-movement requests and null tag elements, with the documented status and RFC 9457 problem-details shape. Missing request bodies MUST return HTTP 400; missing required fields MUST be distinguished from present-but-invalid values. Unknown JSON fields are malformed request shapes and MUST return HTTP 400; present invalid values MUST return HTTP 422. Service-layer validation must reject null tag elements and explicit null descriptions/tags rather than silently defaulting or discarding them. Shared contract tests must clean up every created task or run against a fresh isolated backend so seed parity is deterministic and test order cannot affect results. Fresh-process seed checks must verify exactly the five canonical tasks. Runtime metadata tests must exercise application property binding in a full Spring context without relying on a test fallback constructor.

Java request boundaries MUST preserve workflow-state values as strings until service validation so invalid state values return HTTP 422; missing tasks MUST remain HTTP 404, and both outcomes MUST be covered by native and shared contract tests.

During local Vite development, frontend API clients MUST use relative `/api/v1` paths by default. Each Vite dev server MUST proxy `/api` to a configurable `VITE_PROXY_TARGET`, defaulting to the backend on the same host, so browsing from `localhost` or a changing LAN address remains same-origin. Pairing scripts MUST set the proxy target to the isolated backend port. Direct absolute backend URLs remain supported for production/static hosting configurations, where the deployment is responsible for routing `/api` and configuring CORS when cross-origin access is intentional.

### Pairing runner contract

- `scripts/run-pairing-tests.ps1 -Pairing <name>` runs one matrix entry; `-All` runs all four entries.
- The command returns exit code `0` only when startup, readiness, smoke, and Playwright checks pass; any failure returns a nonzero exit code.
- Logs and Playwright artifacts are written under `test-results/<pairing>/`.
- A 60-second readiness timeout is enforced for each backend and frontend. Backend `503`/`not_ready` responses are retried during this window; `500` responses and malformed health responses fail the stage with diagnostics. Frontend readiness requires `GET /` to return `200`, the application shell to load in the browser, and the browser to complete its initial backend health request; an HTTP server response alone is insufficient.
- Child processes and containers are stopped on both success and failure; `-KeepProcesses` is optional for local debugging only.
- The final output summarizes every pairing and identifies failed startup, readiness, smoke, or browser stages.
- Frontend development servers bind to `0.0.0.0` for LAN access, proxy `/api` to the pairing backend target, and browser checks use the frontend origin rather than embedding a DHCP-assigned backend IP in the client bundle.

## Requirement-to-Test Traceability

| Requirement area | Planned validation |
|---|---|
| FR-002, FR-008b | Backend native tests and shared contract tests for title, description, tag bounds, blank values, duplicate tags, and backend-generated IDs. |
| FR-003, FR-003a, FR-003b | React/Vue component tests and Playwright modal workflow tests, including cancel, read-only fields, save, and deletion confirmation. |
| FR-004, FR-004b, FR-004c | Frontend ordering/state tests, pointer drag smoke test, keyboard movement test, and Done-to-earlier-state pairing test. |
| FR-004d, FR-004e, FR-006, FR-007 | Shared frontend ordering fixtures plus board/list parity assertions in both frontend test suites and Playwright. |
| FR-008, FR-008c, FR-008d | Backend startup seed parity, current-time timestamp mutation, restart reset, and no-local-storage contract/E2E checks. |
| FR-009, FR-015 | Component tests, axe-core scans, keyboard-only Playwright flows, responsive desktop/mobile runs, and failure-state tests. |
| FR-010 through FR-014f | Repository structure checks, Docker smoke tests, OpenAPI contract tests, metadata assertions, same-origin Vite proxy checks, and all four pairing runs from localhost and a LAN frontend origin. |
| FR-016, FR-016a, SC-005, SC-006, SC-007 | CI/test-runner matrix covering every backend/frontend pairing, required edge cases, view modes, and keyboard workflow. |

## Success-Criteria Traceability

| Success criterion | Planned validation |
|---|---|
| SC-001 | Playwright workflow timer for each pairing; create, move, edit, and delete must complete within three minutes. |
| SC-002 | Contract seed parity compares every field of all five tasks against `contracts/seed-tasks.json` in both views. |
| SC-003 | Root and variant README command checks plus all four pairing runner entries. |
| SC-004, SC-004a | Four Docker build/readiness smoke runs and the shared backend contract suite. |
| SC-005 | `run-pairing-tests.ps1 -All` with desktop and mobile Playwright projects. |
| SC-006 | Backend, frontend, contract, and E2E test groups mapped to every listed edge case. |
| SC-007 | Keyboard-only Playwright project covering the complete primary workflow and view switching. |

## Performance Smoke Threshold

The contract smoke suite warms each endpoint once, then performs three measurements for each backend operation against a warm local process. The maximum of the three measurements must remain below 1,000 milliseconds, measured client-side from request start to complete response. The check covers health, metadata, board retrieval, task listing, task retrieval, create, update, state movement, and delete. It runs once per backend and excludes dependency installation, compilation, Docker image build, and cold container startup. Frontend readiness must respond within 60 seconds after its backend is ready. Semantic contract validation must also run with an OpenAPI 3.1-compatible validator, such as `npx @redocly/cli lint specs/001-kanban-technology-showcase/contracts/openapi.yaml`.

## Complexity Tracking

No entries. The four variants are required product scope, not an avoidable architectural violation.
