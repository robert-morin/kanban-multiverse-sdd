---
description: "Implementation tasks for Kanban Technology Showcase feature"
---

# Tasks: Kanban Technology Showcase

**Input**: Design documents from `specs/001-kanban-technology-showcase/`  
**Specification**: [spec.md](spec.md)  
**Implementation Plan**: [plan.md](plan.md)  
**Data Model**: [data-model.md](data-model.md)  
**Research & Decisions**: [research.md](research.md)  
**Validation Guide**: [quickstart.md](quickstart.md)

---

## Phase 1: Setup (Shared Infrastructure & Contracts)

**Purpose**: Establish the canonical fixture and executable API contract that both backend implementations must satisfy.

**Checkpoint**: Contracts and fixtures are defined; both documented and validated against OpenAPI 3.1 semantics.

- [x] T001 Create root project structure per implementation plan in backend/, frontend/, tests/, contracts/, and scripts/
- [x] T002 Create contracts/seed-tasks.json with five canonical seed tasks (101, 205, 309, 412, 518) exactly matching spec.md business rules
- [x] T003 Create specs/001-kanban-technology-showcase/contracts/openapi.yaml with `/api/v1` endpoints: `GET /health`, `GET /metadata`, `GET /board`, `GET /tasks`, `GET /tasks/{id}`, `POST /tasks`, `PUT /tasks/{id}`, `DELETE /tasks/{id}`, including request/response schemas, validation rules, error codes, and RFC 9457 problem details
- [x] T004 Validate OpenAPI 3.1 contract with `npx @redocly/cli lint specs/001-kanban-technology-showcase/contracts/openapi.yaml`
- [x] T005 Create backend project roots: backend/java-spring-boot/ with Maven structure and backend/python-flask/ with Python package structure
- [x] T006 [P] Create frontend project roots: frontend/typescript-react/ with Vite+React scaffolding and frontend/typescript-vue/ with Vite+Vue scaffolding
- [x] T007 [P] Create frontend/shared/ directory structure for styles/, fixtures/, and README.md documenting reusable presentation resources
- [x] T007a Add repository-root .gitignore rules for Maven, Python, Node, test, runtime, and local environment artifacts

---

## Phase 2: Foundational (Blocking Prerequisites - Backend Parity)

**Purpose**: Implement and verify that both backend implementations conform to the same OpenAPI contract and seed behavior.

**⚠️ CRITICAL**: No frontend work can begin until both backends pass the contract test suite.

**Checkpoint**: Both Spring Boot and Flask backends are running, pass the same HTTP contract suite, return identical seed data, and meet performance smoke thresholds.

### Spring Boot Backend Implementation

- [x] T008 Create backend/java-spring-boot/pom.xml with Spring Boot 3.3.3, Spring Web, Spring Validation, JUnit 5, and Mockito dependencies
- [x] T009 Create backend/java-spring-boot/README.md documenting Java 21 requirement, local port (e.g., 8080), startup command, and assumptions for connecting to frontends
- [x] T010 [P] Create Task domain entity in backend/java-spring-boot/src/main/java/.../domain/Task.java with fields: id (immutable), title, description, state, createdAt, updatedAt, tags, and validation annotations
- [x] T011 [P] Create WorkflowState enum in backend/java-spring-boot/src/main/java/.../domain/WorkflowState.java with values: TO_DO, IN_PROGRESS, DONE
- [x] T012 [P] Create TaskRepository interface and in-memory implementation in backend/java-spring-boot/src/main/java/.../repository/ to store and retrieve tasks, supporting create, read, update, delete operations
- [x] T013 [P] Create TaskService in backend/java-spring-boot/src/main/java/.../service/TaskService.java implementing business logic for task CRUD, validation (title 1-200 chars, description max 2000 chars, tags max 50 chars each), state transitions, timestamp mutation (updatedAt is set to current UTC time on any accepted mutation), and new task ID generation with collision retry
- [x] T014 [P] Create TechnologyMetadata entity in backend/java-spring-boot/src/main/java/.../domain/TechnologyMetadata.java returning Spring Boot 3.3.3, framework name, and application version from runtime configuration
- [x] T015 Create TaskController in backend/java-spring-boot/src/main/java/.../api/TaskController.java implementing REST endpoints: `GET /api/v1/health`, `GET /api/v1/metadata`, `GET /api/v1/board`, `GET /api/v1/tasks`, `GET /api/v1/tasks/{id}`, `POST /api/v1/tasks`, `PUT /api/v1/tasks/{id}`, `DELETE /api/v1/tasks/{id}` with proper HTTP status codes and error responses per openapi.yaml
- [x] T016 Implement health endpoint in backend/java-spring-boot/src/main/java/.../api/HealthController.java returning `{"status":"ok"}` with 200 when seed is loaded, or `{"status":"not_ready"}` with 503 while initializing
- [x] T017 Create BootstrapService in backend/java-spring-boot/src/main/java/.../service/BootstrapService.java to load contracts/seed-tasks.json into TaskRepository on application startup
- [x] T018 Configure backend/java-spring-boot/src/main/resources/application.properties with local port, ALLOWED_ORIGINS CORS configuration for frontend origins, and logging levels
- [x] T019 [P] Create unit tests in backend/java-spring-boot/src/test/java/.../service/TaskServiceTest.java covering: title validation (blank, 1-200 chars), description bounds, tag bounds and uniqueness (case-insensitive), workflow state transitions, ID immutability, timestamp updates, and seed data initialization
- [x] T020 [P] Create integration tests in backend/java-spring-boot/src/test/java/.../api/TaskControllerTest.java covering: 200/201/204 responses, 400 (malformed), 422 (invalid fields), 404 (not found), 405 (method not allowed), request/response field matching openapi.yaml, and metadata accuracy
- [x] T021 Create seed comparison test in backend/java-spring-boot/src/test/java/.../integration/SeedParityTest.java comparing all five seed tasks field-by-field against contracts/seed-tasks.json: exact title, description, state, timestamps, and tags

### Flask Backend Implementation

- [x] T022 Create backend/python-flask/requirements.txt with Flask 3.1.x, pytest, pytest-cov, and python 3.13 in backend/python-flask/pyproject.toml or setup.py
- [x] T023 Create backend/python-flask/README.md documenting Python 3.13 requirement, local port (e.g., 5000), startup command, and assumptions for connecting to frontends
- [x] T024 [P] Create Task domain model in backend/python-flask/app/domain/task.py with fields matching Spring Boot, including validation logic for title, description, state, tags, and immutable ID
- [x] T025 [P] Create WorkflowState enum in backend/python-flask/app/domain/workflow_state.py with values: TO_DO, IN_PROGRESS, DONE
- [x] T026 [P] Create TaskRepository interface and in-memory implementation in backend/python-flask/app/repository/task_repository.py for CRUD operations and ID collision retry logic
- [x] T027 [P] Create TaskService in backend/python-flask/app/service/task_service.py with identical business logic to Spring Boot: validation, state transitions, timestamp updates, and ID generation
- [x] T028 [P] Create TechnologyMetadata model in backend/python-flask/app/domain/technology_metadata.py returning Flask version, framework version (e.g., "Flask 3.1.x"), and application version
- [x] T029 Create task API endpoints in backend/python-flask/app/api/task_api.py: `GET /api/v1/health`, `GET /api/v1/metadata`, `GET /api/v1/board`, `GET /api/v1/tasks`, `GET /api/v1/tasks/<id>`, `POST /api/v1/tasks`, `PUT /api/v1/tasks/<id>`, `DELETE /api/v1/tasks/<id>` with JSON responses and status codes matching openapi.yaml
- [x] T030 Implement health endpoint in backend/python-flask/app/api/health_api.py returning `{"status":"ok"}` or `{"status":"not_ready"}` with appropriate status codes
- [x] T031 Create BootstrapService in backend/python-flask/app/service/bootstrap_service.py to load contracts/seed-tasks.json into TaskRepository on app initialization
- [x] T032 Configure backend/python-flask/.env and backend/python-flask/config.py with local port, ALLOWED_ORIGINS CORS configuration, and logging
- [x] T033 [P] Create unit tests in backend/python-flask/tests/test_task_service.py covering validation, transitions, ID immutability, timestamps, and seed initialization
- [x] T034 [P] Create integration tests in backend/python-flask/tests/test_task_api.py covering HTTP status codes, field validation, request/response matching openapi.yaml, and metadata accuracy
- [x] T035 Create seed comparison test in backend/python-flask/tests/test_seed_parity.py comparing all five seed tasks against contracts/seed-tasks.json

### Shared Backend Contract Tests

- [x] T036 Create tests/contract/fixtures/seed_tasks.json derived from contracts/seed-tasks.json for contract test reference
- [x] T037 Create tests/contract/fixtures/create_task_cases.json with valid and invalid task creation scenarios: valid title (1-200 chars), blank title, over-limit title, empty description, over-limit description, valid tags, duplicate tags (case-insensitive), empty tags, over-limit tags
- [x] T038 Create tests/contract/fixtures/validation_cases.json with edge cases for 400/422 validation, malformed JSON, missing required fields, and type mismatches
- [x] T039 Create tests/contract/test_api_contract.py (pytest) parameterized to run against configurable `--backend-url`: health/ready flow, metadata accuracy, board and task collection retrieval, create with validation, update with state transitions, delete, ordering NOT enforced server-side, seed parity (all five tasks match contracts/seed-tasks.json exactly), and error response format (RFC 9457 problem details)
- [x] T040 Run contract tests against Spring Boot backend: `pytest tests/contract/test_api_contract.py --backend-url http://localhost:8080` - all must pass
- [x] T041 Run contract tests against Flask backend: `pytest tests/contract/test_api_contract.py --backend-url http://localhost:5000` - all must pass (confirming identical behavior)
- [x] T042 [P] Create backend performance smoke test in tests/contract/test_performance.py (pytest) measuring health, metadata, board, task list, create, update, move, and delete requests; each must complete in under 1,000 milliseconds on a warm local process, excluding builds and cold startup
- [x] T043 Run performance smoke against both backends and document maximum latency per operation

### Phase 2 Review Remediation

- [x] T043a [P] Add Java request DTO validation and service state validation in backend/java-spring-boot/src/main/java/.../api/TaskController.java and backend/java-spring-boot/src/main/java/.../service/TaskService.java for missing, null, invalid, and wrongly typed workflow states
- [x] T043b [P] Implement shared RFC 9457 problem-details error handling in backend/java-spring-boot/src/main/java/.../api/ and backend/python-flask/app/api/ for malformed JSON, unsupported media types, validation failures, not-found responses, and method-not-allowed responses
- [x] T043c [P] Register ALLOWED_ORIGINS CORS handling in backend/java-spring-boot/src/main/java/.../config/ and backend/python-flask/app/ and add allowed-origin and disallowed-origin tests under the corresponding backend API test directories
- [x] T043d [P] Add Flask mutation payload type validation in backend/python-flask/app/api/task_api.py and backend/python-flask/app/service/task_service.py for string, array, and workflow-state fields, with native API tests covering type mismatches
- [x] T043e Create isolated fresh-process seed parity checks in tests/contract/test_api_contract.py and backend-specific seed tests requiring exactly the five canonical tasks and no mutation-created extras
- [x] T043f Update Java runtime metadata configuration in backend/java-spring-boot/src/main/java/.../config/ and backend/java-spring-boot/src/main/resources/application.properties so the reported framework version is sourced from the running Spring Boot 3.3.3 configuration
- [x] T043g [P] Enforce additionalProperties=false for Java and Flask mutation payloads by rejecting unknown JSON fields with RFC 9457 validation responses
- [x] T043h [P] Reject explicit null values for non-null mutation fields in both backend request boundaries and add parity tests for null title, description, state, and tags payloads
- [x] T043i [P] Add shared contract assertions for RFC 9457 content type and required `type`, `title`, `status`, and `detail` fields across 400, 404, 405, 415, and 422 responses
- [x] T043j [P] Make Flask CORS read ALLOWED_ORIGINS from backend/python-flask/app/config.py and add allowed-origin, disallowed-origin, and OPTIONS preflight tests
- [x] T043k [P] Simplify Flask state movement validation in backend/python-flask/app/api/task_api.py to validate only the required state field and return problem details for all service errors
- [x] T043l Add full Spring application-context metadata and CORS integration tests in backend/java-spring-boot/src/test/java/.../api/ to verify property binding without the standalone test fallback constructor
- [x] T043m [P] Reject unknown fields on Java and Flask `PUT /api/v1/tasks/{id}` and `PUT /api/v1/tasks/{id}/state` requests; add shared contract cases for each endpoint that require exactly HTTP 400, `Content-Type: application/problem+json`, and RFC 9457 `type`, `title`, `status`, and `detail` fields
- [x] T043n [P] Align explicit-null behavior across both backends: return HTTP 422 with RFC 9457 problem details for present null title, description, state, tags, or tag elements; return HTTP 400 with RFC 9457 problem details for a missing required create title; distinguish a present blank title as HTTP 422; add these cases to the shared contract suite
- [x] T043o [P] Extend shared contract tests to assert RFC 9457 content type and required `type`, `title`, `status`, and `detail` fields for HTTP 404, 405, and 415 responses, verify disallowed origins receive no CORS allow-origin header, verify allowed OPTIONS preflight responses include the configured origin and allowed methods/headers, and clean up every task created by the test suite or use an isolated fresh backend fixture
- [x] T043p Remove the Java `TaskController` test fallback constructor and update standalone tests to inject `ApplicationProperties` explicitly; require full-context metadata tests to remain green so runtime property binding cannot be masked
- [x] T043q Remove the unreachable Flask state-movement `KeyError` branch and ensure missing state, invalid state, missing task, and service validation errors all return HTTP 422/404 as appropriate with `application/problem+json` and complete RFC 9457 fields
- [x] T043r [P] Align missing-body handling across both backends and shared contract tests: mutation requests with no body MUST return HTTP 400 `application/problem+json`, while requests with a non-JSON content type MUST return HTTP 415
- [x] T043s [P] Strengthen Flask service-layer validation and native tests so explicit null descriptions/tags and null tag elements raise validation errors instead of being defaulted or discarded
- [x] T043t [P] Tighten shared contract assertions so unknown fields on create, update, and state movement require exactly HTTP 400, and add direct null-field parity cases for title, description, tags, state, and tag elements
- [x] T043u [P] Align Java invalid workflow-state handling with the shared contract: preserve state values as request strings at the Java boundary, return HTTP 422 `application/problem+json` for invalid state values on update and state movement, return HTTP 404 only when the task is missing, and add native plus shared contract tests covering both outcomes
- [x] T043v [P] Configure frontend/typescript-react/vite.config.ts with a `0.0.0.0` dev host and `/api` proxy targeting `VITE_PROXY_TARGET` (defaulting to `http://127.0.0.1:5000`) so LAN browser origins do not require DHCP-assigned CORS entries
- [x] T043w [P] Configure frontend/typescript-vue/vite.config.ts with the same `0.0.0.0` dev host, `/api` proxy, and configurable `VITE_PROXY_TARGET` behavior as the React frontend
- [x] T043x [P] Update frontend/typescript-react/src/services/api.ts and frontend/typescript-vue/src/services/api.ts to use relative `/api/v1` paths when `VITE_BACKEND_BASE_URL` is unset, preserving absolute URL support for deployments that intentionally use cross-origin backends
- [x] T043y [P] Update frontend/typescript-react/.env.example, frontend/typescript-vue/.env.example, frontend/typescript-react/README.md, and frontend/typescript-vue/README.md to document `VITE_PROXY_TARGET`, relative API paths, same-machine and separate-machine proxy targets, and LAN browsing without hardcoded router addresses
- [x] T043z Update tests/e2e/pairing-matrix.json and scripts/run-pairing-tests.ps1 so each pairing passes an isolated backend URL as `VITE_PROXY_TARGET`, verifies the frontend through its LAN-capable origin, and does not embed a DHCP-assigned backend IP in browser API requests
- [x] T043aa [P] Add frontend/typescript-react/src/services/__tests__/api-config.test.ts and frontend/typescript-vue/src/services/__tests__/api-config.test.ts covering relative API requests by default, configurable absolute backend URLs, and proxy-compatible `/api` paths
- [x] T043ab Add a documented LAN smoke check in tests/e2e/ or tests/contract/ that loads each Vite frontend through `http://<host-lan-address>:<frontend-port>`, confirms `/api/v1/health` succeeds through the proxy, and confirms no CORS failure occurs for the changing LAN origin

---

## Phase 3: User Story 1 - Manage a local kanban board (P1) 🎯 MVP

**Goal**: Implement a kanban board where users can create, view, edit, move between workflow states, and delete tasks with validation and persistence through either backend.

**Independent Test**: Start either backend with seed data, create a task with valid title in To Do, edit it in a modal with validation, move it through states (To Do → In Progress → Done), delete it with confirmation, and verify all operations persist and reject invalid inputs.

**Acceptance Criteria from spec.md**:
- Task creation with 1-200 character title and 0-2000 character description, starting in To Do
- Title validation (blank, length limits) with clear error messages
- Edit modal with all editable fields and read-only ID/dates
- Modal cancel leaves saved task unchanged
- Task update persists title, description, and tags
- State movement between all three states
- Tasks move from Done back to earlier states
- Tag add/edit/remove in modal
- Delete with explicit confirmation
- Cancel deletion leaves task unchanged

### Frontend Shared Resources

- [x] T044 Create frontend/shared/styles/global.css with color palette, typography (font families, sizes, line-height), spacing scale, and responsive breakpoints (desktop ≥1280px, tablet, mobile ≤375px)
- [x] T045 Create frontend/shared/styles/kanban.css with board column layout, task card styling, state colors, drag-drop visual feedback, and responsive behavior
- [x] T046 Create frontend/shared/styles/modal.css with modal dialog structure, form field styling, validation error messages, read-only field styling, and accessibility focus states
- [x] T047 Create frontend/shared/fixtures/ordering-test-cases.json with test data for board ordering (updated_at descending, ID ascending within state) and list ordering (normalized title case-insensitive, ID ascending)
- [x] T048 Create frontend/shared/fixtures/canonical-seed.json derived from contracts/seed-tasks.json for both frontend implementations to use in tests
- [x] T049 Create frontend/shared/README.md documenting CSS conventions, reusable styles, test fixtures, and how each frontend variant imports and uses shared resources

### React Frontend Implementation

- [x] T050 Create frontend/typescript-react/package.json with Vite, React 19.x, TypeScript 5.9.x, Vitest, @testing-library/react, and @testing-library/user-event
- [x] T050a Create frontend/typescript-react/index.html mounting the root app element and loading /src/main.tsx so Vite serves the React app at `/`
- [x] T050b Create frontend/typescript-react/tsconfig.json, frontend/typescript-react/tsconfig.node.json, and frontend/typescript-react/vite-env.d.ts for the Vite + React TypeScript toolchain
- [x] T050c Create frontend/typescript-react/.env.example with VITE_BACKEND_BASE_URL, VITE_FRONTEND_NAME, VITE_FRONTEND_FRAMEWORK_VERSION, and VITE_FRONTEND_APP_VERSION defaults for local development
- [x] T051 Create frontend/typescript-react/README.md documenting Node.js 24 LTS requirement, local port (e.g., 3000), startup command, BACKEND_BASE_URL and ALLOWED_ORIGINS environment variables, and technology metadata configuration
- [x] T052 [P] Create API service in frontend/typescript-react/src/services/api.ts implementing fetch wrapper with error handling, headers, and methods for GET/POST/PUT/DELETE requests to backend endpoints
- [x] T053 [P] Create types in frontend/typescript-react/src/types/index.ts for Task, WorkflowState, Board, TechnologyMetadata, and ViewMode
- [x] T054 [P] Create task store/context in frontend/typescript-react/src/features/kanban/context/TaskContext.tsx managing tasks state, fetch operations, create, update, delete, and listeners for backend changes
- [x] T055 [P] Create ordering utilities in frontend/typescript-react/src/features/kanban/utils/ordering.ts: `orderTasksForBoard` (state order, updatedAt desc, ID asc) and `orderTasksForList` (normalized-title case-insensitive, ID asc) with Unicode normalization (NFC) and case folding
- [x] T056 Create TaskCard component in frontend/typescript-react/src/features/kanban/components/TaskCard.tsx displaying task id, title, state, tags; click to open modal
- [x] T057 Create BoardView component in frontend/typescript-react/src/features/kanban/components/BoardView.tsx grouping tasks by state columns (To Do, In Progress, Done), applying board ordering, supporting drag-and-drop for pointer users
- [x] T058 Create ListView component in frontend/typescript-react/src/features/kanban/components/ListView.tsx showing all tasks as rows with id, title, state, tags; applying list ordering
- [x] T059 Create TaskModal component in frontend/typescript-react/src/features/kanban/components/TaskModal.tsx for create and edit: editable fields (title, description, state, tags), read-only fields (id, createdAt, updatedAt), validation errors, save button, cancel button (clears unsaved modal state), and delete with confirmation dialog
- [x] T060 Create KeyboardStateControl component in frontend/typescript-react/src/features/kanban/components/KeyboardStateControl.tsx providing accessible non-drag state movement via select/buttons for keyboard and assistive technology users, achieving the same result as drag-and-drop
- [x] T061 Create ViewModeSwitcher component in frontend/typescript-react/src/features/kanban/components/ViewModeSwitcher.tsx with buttons/tabs to switch between board and list views
- [x] T062 Create MetadataDisplay component in frontend/typescript-react/src/features/kanban/components/MetadataDisplay.tsx displaying frontend technology, frontend framework version, frontend app version (from env), backend technology, backend framework version, backend app version (from backend metadata)
- [x] T063 Create KanbanApp root component in frontend/typescript-react/src/features/kanban/KanbanApp.tsx composing all views, handling errors, empty state, and loading state; fetch metadata on startup and verify backend connectivity
- [x] T064 [P] Create unit tests in frontend/typescript-react/src/features/kanban/utils/__tests__/ordering.test.ts for board ordering (updated_at desc, ID asc per state) and list ordering (normalized title case-insensitive, ID asc)
- [x] T065 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/TaskCard.test.tsx: render with all fields, click opens modal, tags display
- [x] T066 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/BoardView.test.tsx: render all states, apply board ordering, grouping by state, drag-and-drop smoke test with drag target validation
- [x] T067 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/ListView.test.tsx: render all tasks, apply list ordering, columns show id/title/state/tags
- [x] T068 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/TaskModal.test.tsx: create modal, edit modal, title/description/tags validation, state selection, read-only fields, save/cancel/delete workflows, delete confirmation
- [x] T069 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/KeyboardStateControl.test.tsx: keyboard-only state movement, no mouse required, same result as drag-and-drop
- [x] T070 [P] Create component tests in frontend/typescript-react/src/features/kanban/__tests__/ViewModeSwitcher.test.tsx: toggle between board and list, state is maintained when switching
- [x] T071 Create integration tests in frontend/typescript-react/src/features/kanban/__tests__/KanbanApp.integration.test.tsx: fetch seed data, render board/list, create/update/delete workflows, error states, view switching, metadata accuracy
- [x] T072 Configure frontend/typescript-react/vitest.config.ts for unit and component test execution
- [x] T073 Configure frontend/typescript-react/vite.config.ts with VITE_BACKEND_BASE_URL, VITE_FRONTEND_NAME, VITE_FRONTEND_FRAMEWORK_VERSION, VITE_FRONTEND_APP_VERSION from environment
- [x] T074 Update frontend/typescript-react/src/main.tsx to inject environment variables for technology metadata
- [x] T075 Run React component and integration tests against local Spring Boot backend: `npm test` - all must pass
- [x] T076 Run React component and integration tests against local Flask backend: `npm test` - all must pass (confirming React+Flask parity)

### Vue Frontend Implementation

- [x] T077 Create frontend/typescript-vue/package.json with Vite, Vue 3.x, TypeScript 5.9.x, Vitest, @testing-library/vue, and @testing-library/user-event
- [x] T077a Create frontend/typescript-vue/index.html mounting the app root element and loading /src/main.ts so Vite serves the Vue app at `/`
- [x] T077b Create frontend/typescript-vue/tsconfig.json, frontend/typescript-vue/tsconfig.node.json, and frontend/typescript-vue/vite-env.d.ts for the Vite + Vue TypeScript toolchain
- [x] T077c Create frontend/typescript-vue/.env.example with VITE_BACKEND_BASE_URL, VITE_FRONTEND_NAME, VITE_FRONTEND_FRAMEWORK_VERSION, and VITE_FRONTEND_APP_VERSION defaults for local development
- [x] T078 Create frontend/typescript-vue/README.md documenting Node.js 24 LTS requirement, local port (e.g., 3001), startup command, BACKEND_BASE_URL and ALLOWED_ORIGINS environment variables, and technology metadata configuration
- [x] T079 [P] Create API service in frontend/typescript-vue/src/services/api.ts with identical functionality to React version
- [x] T080 [P] Create types in frontend/typescript-vue/src/types/index.ts matching React version
- [x] T081 [P] Create task composable in frontend/typescript-vue/src/features/kanban/composables/useKanban.ts managing state, fetch, CRUD, and error handling (Vue equivalent of React context)
- [x] T082 [P] Create ordering utilities in frontend/typescript-vue/src/features/kanban/utils/ordering.ts identical to React version
- [x] T083 Create TaskCard component in frontend/typescript-vue/src/features/kanban/components/TaskCard.vue with identical styling and behavior to React version
- [x] T084 Create BoardView component in frontend/typescript-vue/src/features/kanban/components/BoardView.vue with state grouping, board ordering, drag-and-drop, and identical layout to React version
- [x] T085 Create ListView component in frontend/typescript-vue/src/features/kanban/components/ListView.vue with list ordering and identical layout to React version
- [x] T086 Create TaskModal component in frontend/typescript-vue/src/features/kanban/components/TaskModal.vue with all edit fields, validation, save/cancel/delete, and identical UX to React version
- [x] T087 Create KeyboardStateControl component in frontend/typescript-vue/src/features/kanban/components/KeyboardStateControl.vue providing accessible keyboard-only state movement matching React version
- [x] T088 Create ViewModeSwitcher component in frontend/typescript-vue/src/features/kanban/components/ViewModeSwitcher.vue for view mode toggling matching React version
- [x] T089 Create MetadataDisplay component in frontend/typescript-vue/src/features/kanban/components/MetadataDisplay.vue displaying technology metadata matching React version
- [x] T090 Create KanbanApp root component in frontend/typescript-vue/src/features/kanban/KanbanApp.vue composing all views, error handling, empty state, and metadata fetch matching React version
- [x] T091 [P] Create unit tests in frontend/typescript-vue/src/features/kanban/utils/__tests__/ordering.test.ts with identical test cases to React version
- [x] T092 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/TaskCard.test.ts for all fields, modal open, tags
- [x] T093 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/BoardView.test.ts for state grouping, board ordering, drag smoke test
- [x] T094 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/ListView.test.ts for list ordering, columns
- [x] T095 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/TaskModal.test.ts for create, edit, validation, state, save/cancel/delete
- [x] T096 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/KeyboardStateControl.test.ts for keyboard-only state movement
- [x] T097 [P] Create component tests in frontend/typescript-vue/src/features/kanban/__tests__/ViewModeSwitcher.test.ts for view toggling
- [x] T098 Create integration tests in frontend/typescript-vue/src/features/kanban/__tests__/KanbanApp.integration.test.ts for seed data, workflows, errors, view switching, metadata
- [x] T099 Configure frontend/typescript-vue/vitest.config.ts for test execution
- [x] T100 Configure frontend/typescript-vue/vite.config.ts with environment variables
- [x] T101 Update frontend/typescript-vue/src/main.ts to inject environment variables
- [x] T102 Run Vue component and integration tests against local Spring Boot backend: `npm test` - all must pass
- [x] T103 Run Vue component and integration tests against local Flask backend: `npm test` - all must pass (confirming Vue+Flask parity)

**Checkpoint at US1 completion**: Both React and Vue frontends can create, view, edit, delete tasks and switch between board and list views using either backend. Task data persists and ordering matches spec.md rules.

---

## Phase 4: User Story 2 - Switch between board and list views (P1)

**Goal**: Verify that both views display identical task data, support consistent workflows, and apply documented ordering rules.

**Independent Test**: Create seeded tasks, switch between board and list views, verify every task appears in both, matching all fields and current state, and confirm board ordering (updated_at desc, ID asc per state) and list ordering (normalized title case-insensitive, ID asc) are applied correctly.

**Acceptance Criteria from spec.md**:
- Board view groups tasks by state columns in order: To Do, In Progress, Done
- List view shows all tasks as rows with id, title, state, tags
- Clicking task in either view opens shared modal
- State change in modal persists in both views
- Switching views after a change reflects the change immediately
- Board orders by updated_at descending, then ID ascending per state
- List orders by normalized title (Unicode NFC, case-insensitive), then ID ascending
- Empty state is informative and retains create controls

### Tests for User Story 2

- [x] T103 [P] [US2] Create board/list parity test in frontend/typescript-react/src/features/kanban/__tests__/ViewParity.test.tsx: render board view with seed tasks, switch to list, verify every task and field match, switch back to board, verify consistency
- [x] T104 [P] [US2] Create board ordering test in frontend/typescript-react/src/features/kanban/__tests__/BoardOrdering.test.tsx: verify board order is by state, then updatedAt desc, then ID asc using test fixtures
- [x] T105 [P] [US2] Create list ordering test in frontend/typescript-react/src/features/kanban/__tests__/ListOrdering.test.tsx: verify list order is by Unicode-normalized case-folded title, then ID asc using test fixtures with accent variants and case variations
- [x] T106 [P] [US2] Create empty state test in frontend/typescript-react/src/features/kanban/__tests__/EmptyState.test.tsx: verify empty board shows informative message and retain create button
- [x] T107 [P] [US2] Create board/list parity test in frontend/typescript-vue/src/features/kanban/__tests__/ViewParity.test.ts: same test as React version
- [x] T108 [P] [US2] Create board ordering test in frontend/typescript-vue/src/features/kanban/__tests__/BoardOrdering.test.ts: same test as React version
- [x] T109 [P] [US2] Create list ordering test in frontend/typescript-vue/src/features/kanban/__tests__/ListOrdering.test.ts: same test as React version
- [x] T110 [P] [US2] Create empty state test in frontend/typescript-vue/src/features/kanban/__tests__/EmptyState.test.ts: same test as React version

**Checkpoint at US2 completion**: Board and list views show identical task data with correct ordering. View switching is immediate and consistent.

---

## Phase 5: User Story 3 - Compare technology variants (P2)

**Goal**: Package each backend and frontend as independently runnable containers with documented configuration, make variants identifiable at runtime, and enable all four frontend/backend pairings to work equivalently.

**Independent Test**: Inspect project structure and verify four frontend and backend subdirectories exist with own Dockerfiles. Run each variant's documented local command and confirm it starts. Inspect the running UI and verify it displays the correct frontend and backend technology names and versions.

**Acceptance Criteria from spec.md**:
- Four technology variant directories exist and are independently locatable
- Each variant has its own Dockerfile with no dependencies on other variant images
- Each variant documents local run instructions, port, startup command, and assumptions
- All four frontend/backend pairings are compatible
- React and Vue interfaces are visually and terminologically consistent
- UI displays actual frontend and backend technology names and versions
- Same API contract holds for all four pairings

### Dockerfile & Runtime Configuration

- [x] T111 Create backend/java-spring-boot/Dockerfile: multistage build with Maven, Java 21 base image, HEALTHCHECK for readiness, expose port, `ENTRYPOINT` with startup command, CORS configuration via `ALLOWED_ORIGINS` environment variable
- [x] T112 Create backend/python-flask/Dockerfile: Python 3.13 base image, pip install requirements, HEALTHCHECK for readiness, expose port, `ENTRYPOINT` with startup command, CORS configuration via `ALLOWED_ORIGINS` environment variable
- [x] T113 Create frontend/typescript-react/Dockerfile: Node.js 24 base image, npm install, npm run build (production build), serve compiled assets on configured port, pass `VITE_BACKEND_BASE_URL`, `VITE_FRONTEND_NAME`, `VITE_FRONTEND_FRAMEWORK_VERSION`, `VITE_FRONTEND_APP_VERSION` at build time or runtime
- [x] T114 Create frontend/typescript-vue/Dockerfile: Node.js 24 base image, npm install, npm run build (production build), serve compiled assets on configured port, pass environment variables matching React variant
- [x] T115 [P] Create backend/java-spring-boot/docker-run.ps1 documenting: docker build command, environment variables (e.g., ALLOWED_ORIGINS, PORT), example run command, exposed port, and health check command
- [x] T116 [P] Create backend/python-flask/docker-run.ps1 documenting build, environment variables, example run, port, and health check
- [x] T117 [P] Create frontend/typescript-react/docker-run.ps1 documenting build, runtime `BACKEND_URL`, technology metadata, example run, port, and verification of `/` plus proxied `/api/v1/health`
- [x] T118 [P] Create frontend/typescript-vue/docker-run.ps1 documenting build, runtime `BACKEND_URL`, technology metadata, example run, port, and verification of `/` plus proxied `/api/v1/health`
- [x] T119 [P] Create tests/docker/smoke.ps1 (PowerShell) to build and smoke-test each variant: build image, start container with health check, call one endpoint (e.g., `GET /api/v1/health` for backends, `GET /` for frontends), verify 200 response or expected payload, stop container, report success/failure
- [x] T119a [P] Configure frontend/typescript-react/nginx.conf.template and frontend/typescript-vue/nginx.conf.template to proxy `/api/` to runtime `BACKEND_URL`, and extend tests/docker/smoke.ps1 with all four containerized frontend/backend pairing checks

### Technology Metadata Runtime Configuration

- [x] T120 Create backend/java-spring-boot/src/main/java/.../config/ApplicationProperties.java to read `app.version`, `framework.name`, `framework.version` from application.properties, injectable into TechnologyMetadata
- [x] T121 Create backend/python-flask/app/config/config.py to read `APP_VERSION`, `FRAMEWORK_NAME`, `FRAMEWORK_VERSION` from environment variables, injectable into TechnologyMetadata
- [x] T122 Ensure backend/java-spring-boot/src/main/resources/application.properties includes: `app.version=${project.version}`, `framework.name=Spring Boot`, `framework.version=${spring-boot.version}` (Maven-injected)
- [x] T123 Ensure backend/python-flask/.env.example and documentation include: `APP_VERSION=1.0.0-preview`, `FRAMEWORK_NAME=Flask`, `FRAMEWORK_VERSION=3.1.x`
- [x] T124 Configure frontend/typescript-react/vite.config.ts and build to pass: `VITE_FRONTEND_NAME=React`, `VITE_FRONTEND_FRAMEWORK_VERSION=19.x` (from package.json), `VITE_FRONTEND_APP_VERSION=1.0.0-preview` from build-time environment
- [x] T125 Configure frontend/typescript-vue/vite.config.ts and build to pass: `VITE_FRONTEND_NAME=Vue`, `VITE_FRONTEND_FRAMEWORK_VERSION=3.x`, `VITE_FRONTEND_APP_VERSION=1.0.0-preview`
- [x] T126 Update React MetadataDisplay to fetch backend metadata from `GET /api/v1/metadata` and display all six fields: frontend name, frontend framework version, frontend app version, backend name, backend framework version, backend app version
- [x] T127 Update Vue MetadataDisplay to fetch backend metadata identically to React and display all six fields
- [x] T128 Verify backend/java-spring-boot/.../api/TaskController.java returns: `{ "name": "Spring Boot", "frameworkVersion": "3.3.3", "applicationVersion": "1.0.0-preview" }` from bound runtime properties
- [x] T129 Verify backend/python-flask/app/api/metadata_api.py returns identical JSON structure

### Pairing Matrix & E2E Test Infrastructure

- [x] T130 Create tests/e2e/pairing-matrix.json with four entries: `{ "name": "react-spring-boot", "frontend": "typescript-react", "backend": "java-spring-boot", "frontendPort": 3000, "backendPort": 8080, "frontendOrigin": "http://localhost:3000" }` (and similar for react-flask, vue-spring-boot, vue-flask)
- [x] T131 Create tests/e2e/playwright.config.ts: desktop project (1280x720), mobile project (375x667), timeout 60s per test, baseURL configured per pairing, screenshot/video on failure
- [x] T132 Create scripts/run-pairing-tests.ps1 (PowerShell) that: reads pairing-matrix.json, parses `-Pairing <name>` or `-All` argument, starts backend process/container with health polling (60s timeout, retry on 503 "not_ready", fail on 500 or malformed), starts frontend with `BACKEND_BASE_URL` and `ALLOWED_ORIGINS`, waits for frontend readiness (GET / returns 200, browser loads app shell, app completes initial backend health call), runs Playwright tests, captures logs under `test-results/<pairing>/`, cleans up processes/containers in finally block, returns 0 on all-pass or nonzero on any failure
- [x] T133 Create tests/e2e/kanban.spec.ts (Playwright) covering all four pairings: verify seed data (all five tasks, exact fields), verify technology metadata display (frontend name/version, backend name/version), create valid task in To Do, reject blank/over-limit title with validation message, edit task title/description/state/tags in modal, verify edits persist across view switch, move task by pointer drag-and-drop, move task by keyboard state control, move Done task to earlier state, delete with confirmation, cancel deletion, handle backend unavailability (503 error) and verify user-friendly error without discarding unsaved modal state, run Playwright accessibility check (no critical violations per axe-core), verify view switch is immediate and consistent

### Documentation & Parity Verification

- [x] T134 Create README.md at repository root documenting: feature purpose, local system requirements (Node 24 LTS, Java 21, Python 3.13, Docker), supported framework versions, quick start section for each pairing (backend startup command, frontend startup command), port reference (backend 8080/5000, frontend 3000/3001), API contract location (specs/.../contracts/openapi.yaml), test-runner usage (scripts/run-pairing-tests.ps1 -All), and success criteria reference
- [x] T135 Verify backend/java-spring-boot/README.md includes: Java 21 requirement, Maven/Gradle setup, startup command (e.g., `mvn spring-boot:run`), localhost port (8080), example CORS configuration, and how to connect a frontend
- [x] T136 Verify backend/python-flask/README.md includes: Python 3.13 requirement, pip install command, startup command (e.g., `flask run`), localhost port (5000), example CORS environment variables, and how to connect a frontend
- [x] T137 Verify frontend/typescript-react/README.md includes: Node 24 LTS requirement, npm install and npm run dev, port (3000), BACKEND_BASE_URL configuration, technology metadata environment variables, and which backends it can connect to
- [x] T138 Verify frontend/typescript-vue/README.md includes: Node 24 LTS requirement, npm install and npm run dev, port (3001), BACKEND_BASE_URL configuration, technology metadata environment variables, and which backends it can connect to
- [x] T139 Create frontend/shared/README.md documenting: CSS organization and how both React and Vue import shared styles, shared test fixtures location and usage, ordering logic reuse, and decision to keep variant-specific components separate for genuine technology comparison

**Checkpoint at US3 completion**: All four frontend/backend pairings are independently runnable and compatible. Each variant is clearly identified at runtime with correct technology and version information.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, documentation, accessibility, and success-criteria verification.

**Checkpoint**: All stories complete, all success criteria met, documentation current, and feature ready for review.

### Accessibility & Responsive Design Validation

- [x] T140 [P] Run axe-core accessibility audit in Playwright tests for both React and Vue frontends at desktop and mobile viewports, assert no critical violations
- [x] T141 [P] Verify keyboard-only navigation works for all primary workflows: create task (Tab to form, Enter to submit), edit task (Tab through modal fields, Shift+Tab to navigate backwards), move task (keyboard state control, arrow keys or select dropdown), delete task (Tab to button, Enter to confirm), switch views (Tab to button, Enter to switch), no unreachable controls
- [x] T142 [P] Verify responsive layout at desktop (1280x720), tablet (768x1024), and mobile (375x667) viewports: no content overflow, no truncation of critical fields, task cards readable, modal centered and scrollable, no lost functionality on smaller screens
- [x] T143 Test focus management: focus visible on interactive elements, focus moves logically through modal/form, no focus trap except intentional modal, focus returns to trigger after modal close, focus management documented

### Requirement Traceability & Gate Verification

- [x] T144 Create tests/requirement-traceability.md mapping every FR-* and SC-* from spec.md to test locations: FR-001 (local-only, no hosted) → contract tests, Dockerfile tests; FR-002 (create task) → backend/frontend unit tests, Playwright; FR-003 (edit/delete) → modal component tests, Playwright; etc.
- [ ] T145 Verify FR-001 through FR-016a: local-only, no accounts, no collaboration; title/description bounds; edit modal; state transitions; board/list views; backend authority; seed data reset on restart; Dockerfiles per variant; REST contract; API contract tests; metadata display; accessibility; automated tests; four-pairing validation
- [ ] T146 Verify SC-001: user can create, move, edit, delete task in under 3 minutes via Playwright timer per pairing
- [ ] T147 Verify SC-002: all five seed tasks match contracts/seed-tasks.json identically in both views after fresh backend start
- [ ] T148 Verify SC-003: all four variants documented and startable from root per documentation
- [ ] T149 Verify SC-004 & SC-004a: all four Dockerfiles build and run independently, contract tests pass against both backends
- [ ] T150 Verify SC-005: Playwright test suite passes all four pairings at 1280x720 and 375x667 viewports, including create, edit, tag, state move, view switch, delete, confirmation workflows
- [ ] T151 Verify SC-006: 100% coverage of edge cases via test summary: validation (blank/length), tags (unique, case-insensitive), deletion confirmation, modal behavior, state transitions from Done, empty board, backend unavailability
- [ ] T152 Verify SC-007: keyboard-only users can complete all workflows without mouse or unreachable controls

### Documentation Updates

- [x] T153 Verify README.md is current: purpose, requirements, quick start for each pairing, test-runner usage, port reference, requirements traceability link
- [x] T154 Update specs/001-kanban-technology-showcase/README.md if missing: summarize feature, link to plan.md, spec.md, data-model.md, contracts/openapi.yaml, quickstart.md
- [x] T155 Verify contracts/README.md documents: canonical fixture location and mutation rules, OpenAPI version, REST contract summary, how to validate with @redocly/cli
- [x] T156 Verify tests/README.md documents: contract test execution (pytest), backend unit test execution (mvn test, pytest), frontend unit test execution (npm test), E2E test execution (npm run test:e2e or Playwright runner), Docker smoke test execution

### Final Validation & Success Gate

- [ ] T157 Run full test suite: backend contract tests (Spring + Flask), backend unit tests, frontend unit tests (React + Vue), Playwright E2E for all four pairings, Docker smoke tests, accessibility audit, keyboard navigation tests, performance smoke check
- [ ] T158 Confirm seed data parity: fresh Spring Boot backend returns identical seed as contracts/seed-tasks.json, fresh Flask backend returns identical seed, both backends return seed after restart
- [ ] T159 Verify performance: backend operations (health, metadata, board, list, create, update, move, delete) complete in under 1,000ms on warm process for Spring Boot, under 1,000ms for Flask
- [ ] T160 Verify frontend readiness: React and Vue both respond within 60 seconds after backend ready, include successful backend health call in readiness check
- [ ] T161 Run tests/docker/smoke.ps1: build all four variants, start each, verify readiness, run smoke request, stop cleanly
- [ ] T162 Run scripts/run-pairing-tests.ps1 -All: all four pairings pass startup, readiness, smoke, and Playwright stages; generate result summary; exit 0
- [ ] T163 [P] Final documentation review: README.md current and complete, variant READMEs match actual ports/commands, contract documentation accurate, test documentation matches actual locations, quickstart.md validated against implementation

**Checkpoint at Polish completion**: Feature meets all success criteria, all tests pass, documentation is current and accurate, all four pairings work equivalently, accessibility and responsive design validated, and feature is ready for delivery.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - can start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion - **BLOCKS all user story work**
- **Phase 3 (US1 - Core Kanban)**: Depends on Phase 2 completion - **MVP scope**
- **Phase 4 (US2 - Views)**: Depends on Phase 3 completion - part of P1 scope
- **Phase 5 (US3 - Variants)**: Depends on Phases 1-4 completion - P2 scope
- **Phase N (Polish)**: Depends on all user stories, runs final validation

### User Story Dependencies

- **US1 (Manage Kanban Board)**: Blocks US2 (both are P1 but US1 is core)
- **US2 (View Switching)**: Depends on US1 (shares components and API)
- **US3 (Compare Variants)**: Depends on US1+US2 (wraps working implementations in containers)

### Within Each User Story

- Backend API contract (Phase 2) must be complete before frontend development (US1)
- Both backends must pass contract tests before frontend pairing tests (US1)
- React/Vue component tests can run in parallel against same backend (T050-T102 parallelizable)
- View parity tests run after both frontends complete US1 (T103-T110)

### Parallel Opportunities

**Phase 1**:
- T001-T007: All setup tasks can run in parallel

**Phase 2**:
- T008-T021: Spring Backend (T008-T021) can run in parallel with T022-T035 Flask Backend
- T010-T014, T019-T021: Spring unit/test tasks are parallelizable
- T024-T027, T033-T035: Flask unit/test tasks are parallelizable
- T036-T039: Contract test fixture setup can run in parallel with backend implementations
- T040-T042: Contract test runs against backends (sequential: Spring first, then Flask, to confirm parity)

**Phase 3 (US1)**:
- T044-T049: Frontend/shared resources (T044-T049) can run in parallel with backend testing (T040-T042)
- React frontend T050-T075 can run in parallel with Vue frontend T076-T102 once T044-T049 complete
  - Within React: T050-T054 (setup/services) before T055-T062 (components) before T063-T070 (tests)
  - Within Vue: T076-T081 (setup/services) before T082-T089 (components) before T090-T097 (tests)
  - Tests T063-T070 and T090-T097 are parallelizable within each framework
- T074-T075 (React backend tests) can run in parallel with T101-T102 (Vue backend tests)

**Phase 4 (US2)**:
- T103-T105 (React view tests) can run in parallel with T107-T109 (Vue view tests)

**Phase 5 (US3)**:
- T111-T114: Dockerfiles for all four variants (parallelizable)
- T115-T118: Runtime documentation (parallelizable)
- T120-T127: Technology metadata configuration for all variants (parallelizable)

**Phase N (Polish)**:
- T140-T142: Accessibility, keyboard, responsive tests (parallelizable across pairings)

### MVP Scope

**Minimum viable feature**: Phase 1 + Phase 2 + Phase 3 (US1) + Phase 4 (US2) = **Core kanban with both views and dual backends**

**Extended scope**: Add Phase 5 (US3 - Variant packaging/containers) and Phase N (Final validation)

---

## Summary

- **Total Tasks**: 184
- **Phase 1**: 8 tasks
- **Phase 2**: 56 tasks (Spring Backend: 14, Flask Backend: 14, Shared Contract Tests: 8, Review Remediation: 20)
- **Phase 3 (US1)**: 83 tasks (Frontend Shared: 6, React: 25, Vue: 25, Tests: 27)
- **Phase 4 (US2)**: 8 tasks (React: 4, Vue: 4)
- **Phase 5 (US3)**: 21 tasks (Dockerfiles/Config: 19, Pairing/E2E: 2)
- **Phase N (Polish)**: 8 tasks

### Key Milestones

1. ✓ Contracts defined and validated (end of Phase 1)
2. ✓ Both backends pass contract suite (end of Phase 2)
3. ✓ Core kanban working in React and Vue with both backends (end of Phase 3)
4. ✓ Board and list views verified consistent (end of Phase 4)
5. ✓ All four pairings packaged, documented, and validated (end of Phase 5)
6. ✓ Feature complete, all success criteria met (end of Phase N)

### Parallel Execution Example: US1 Core Implementation

With full team capacity, these phases can overlap:

1. **Phase 1** (Setup): Days 1-2, 1 engineer
2. **Phase 2 + Frontend Shared** (Parallel from day 2):
   - Spring Backend (T008-T021): 3-5 days
   - Flask Backend (T022-T035): 3-5 days (parallel)
   - Contract Tests (T036-T042): 2-3 days (parallel)
   - Frontend Shared (T044-T049): 1-2 days (parallel)
3. **Phase 3 (Parallel from day 6-7)**:
   - React Frontend (T050-T075): 5-7 days
   - Vue Frontend (T076-T102): 5-7 days (parallel)
4. **Phase 4 (Day 12+)**: View parity tests and validation (2-3 days)

**Sequential MVP Delivery**: Phase 1 → Phase 2 → Phase 3 → Phase 4 (approximately 12-15 days for one engineer)
