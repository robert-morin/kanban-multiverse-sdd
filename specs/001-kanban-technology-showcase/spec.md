# Feature Specification: Kanban Technology Showcase

**Feature Branch**: `001-kanban-technology-showcase`

**Created**: 2026-08-17

**Status**: Draft

**Input**: User description: "Create a web application to showcase various backend and frontend technologies. The application will be a kanban board with a simple interface, with a board view and a list view for tasks. For now the application will be local only. The various frontend will be in a frontend directory and the backend in a backend directory. In this version, there will be a ReactJs and VueJs frontend, both using typescript. There will be a java spring boot and python flask backend. All the options will be in its own subdirectory, for exemple frontend/typescript-react or backend/java-spring-boot. Each of the frontend or backend version will have its own dockerfile."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage a local kanban board (Priority: P1)

As a developer evaluating the showcase, I want to create, view, update, and move tasks on a simple kanban board so that I can understand the application's core behavior regardless of which technology variant I run.

**Why this priority**: Task management is the central user value and is required for every implementation to be a meaningful showcase.

**Independent Test**: Start any complete frontend/backend pairing locally, use the reset seed board with tasks in all workflow states, create a task in `To Do`, edit it in a modal, move it through the workflow, and delete it with both confirmation outcomes.

**Acceptance Scenarios**:

1. **Given** the seeded local board, **When** the user creates a task with a non-blank title of no more than 200 characters, **Then** the task appears in the `To Do` workflow state with its title visible.
2. **Given** the user enters a whitespace-only title or exceeds 200 characters for a title or 2,000 characters for a description, **When** the user submits the task, **Then** the task is not saved and a clear validation message identifies the invalid field.
3. **Given** an existing task, **When** the user selects edit, **Then** the task opens in the shared task modal containing its editable fields and all task fields can be viewed there.
4. **Given** an open edit modal, **When** the user cancels editing, **Then** the saved task remains unchanged and unsaved modal data does not need to be retained.
5. **Given** an existing task, **When** the user edits its title or description and saves the modal, **Then** the updated values are shown wherever the task appears.
6. **Given** an existing task, **When** the user moves it to another workflow state, **Then** it leaves the previous state and appears in the selected state.
7. **Given** a completed task in `Done`, **When** the user moves it to `In Progress` or `To Do`, **Then** the task appears in the selected earlier state and remains editable.
8. **Given** an existing task, **When** the user adds, edits, or removes tags in the shared task modal and saves, **Then** the task displays the resulting unique tags and the change is reflected in both views.
9. **Given** an existing task, **When** the user deletes it and confirms the action, **Then** the task is no longer present on the board or in the list.
10. **Given** an existing task, **When** the user cancels the deletion confirmation, **Then** the task remains unchanged and visible.

### User Story 2 - Switch between board and list views (Priority: P1)

As a developer evaluating the showcase, I want to switch between a board view and a list view so that I can compare two ways of presenting the same task data.

**Why this priority**: Both views are explicitly required and together demonstrate that the implementations share a consistent data model while offering different reading patterns.

**Independent Test**: Create or use seeded tasks, switch between views, and verify that every task and its current workflow state is represented consistently in both views.

**Acceptance Scenarios**:

1. **Given** tasks in multiple workflow states, **When** the user selects board view, **Then** tasks are grouped into clearly labeled workflow columns and each task displays its identifier, title, workflow state, and tags.
2. **Given** tasks in multiple workflow states, **When** the user selects list view, **Then** the same tasks are shown as rows or items displaying their identifier, title, workflow state, and tags.
3. **Given** a task in either view, **When** the user opens its details, **Then** a modal displays the remaining task information, including description and dates.
4. **Given** a task in list view, **When** the user opens the shared task edit modal and selects a different state, **Then** the task is saved in the selected state and the list reflects the change.
5. **Given** the user changes a task in one view, **When** the user switches to the other view, **Then** the change is immediately reflected there.
6. **Given** multiple tasks in one workflow state, **When** the user views that state in board view, **Then** tasks are ordered by last updated date, with the most recently updated task first.
7. **Given** multiple tasks in the board, **When** the user views them in list view, **Then** tasks are ordered by normalized task title using case-insensitive Unicode comparison, with numeric task identifier as the tie-breaker for equal normalized titles.

### User Story 3 - Compare technology variants (Priority: P2)

As a developer learning or comparing technologies, I want each frontend and backend option to be independently identifiable and runnable so that I can inspect and demonstrate the same application concept in different technology combinations.

**Why this priority**: Technology comparison is the purpose of the showcase, but it depends on the core kanban behavior and views being available first.

**Independent Test**: Inspect the project structure and launch each frontend and backend variant independently using its documented local workflow; verify that each variant exposes the same essential task behavior and view choices.

**Acceptance Scenarios**:

1. **Given** the project source, **When** the user browses the frontend directory, **Then** separate TypeScript React and TypeScript Vue implementations are present in their own subdirectories.
2. **Given** the project source, **When** the user browses the backend directory, **Then** separate Java Spring Boot and Python Flask implementations are present in their own subdirectories.
3. **Given** any frontend or backend variant, **When** the user follows its local run instructions, **Then** it starts without requiring a hosted service or external production infrastructure and exposes the same board reset data.
4. **Given** a frontend or backend variant, **When** the user inspects its directory, **Then** it contains its own Dockerfile and does not rely on another variant's container definition.
5. **Given** either frontend implementation, **When** it is connected to either backend implementation, **Then** it can perform the complete documented task workflow through the shared API.
6. **Given** the React and Vue frontend implementations, **When** the user performs the same workflow, **Then** the interfaces use the same terminology, information hierarchy, visual language, and interaction outcomes, with only technology-appropriate implementation differences.
7. **Given** a running frontend connected to a backend, **When** the user views the application UI, **Then** the UI identifies the currently used frontend and backend technology versions.

### Edge Cases

- A task cannot be created or updated with a blank or whitespace-only title; the user receives a clear validation message and existing tasks remain unchanged.
- A title cannot exceed 200 characters and a description cannot exceed 2,000 characters; the user receives a clear validation message when either limit is exceeded.
- A tag cannot be empty, exceed 50 characters, or duplicate another tag on the same task when compared case-insensitively; the same tag may be used on different tasks.
- If the authoritative local backend is unavailable, the application shows an actionable error and does not silently discard unsaved changes.
- If a task has an unknown or invalid workflow state, it is presented in a recoverable fallback state rather than disappearing.
- Narrow screens and keyboard-only navigation must keep task creation, editing, moving, deleting, and view switching usable without overlap or inaccessible controls. Drag and drop is required for pointer users, while accessible non-drag controls must provide the same task movement capability.

### Business Rules

- The backend process resets its data to the canonical seed board at every startup. Backend persistence applies only while that process is running; restarting a backend, including restarting its Docker container, intentionally discards all changes and restores the seed board.
- The board is seeded with the following canonical tasks. Both backends MUST expose these exact records after startup:

	| ID | Title | Description | State | Created At | Updated At | Tags |
	|---:|---|---|---|---|---|---|
	| 101 | Plan release | Prepare the local release checklist. | To Do | 2026-01-10T09:00:00.000Z | 2026-01-10T09:00:00.000Z | planning, release |
	| 205 | Fix login bug | Reproduce and resolve the sample login issue. | In Progress | 2026-01-11T09:00:00.000Z | 2026-01-12T14:30:00.000Z | Bug, frontend |
	| 309 | Write documentation | Document the local setup and API workflow. | Done | 2026-01-09T12:00:00.000Z | 2026-01-13T16:00:00.000Z | docs |
	| 412 | Review API contract | Compare both backend responses against the shared contract. | To Do | 2026-01-12T08:00:00.000Z | 2026-01-12T08:00:00.000Z | backend, API |
	| 518 | Prepare demo | Prepare a short technology comparison walkthrough. | In Progress | 2026-01-13T10:00:00.000Z | 2026-01-13T10:00:00.000Z | demo |

- New tasks are created in the `To Do` workflow state.
- Cancelling an edit modal leaves the saved task unchanged; unsaved modal values do not need to be restored when the modal is reopened.
- Deleting a task requires explicit confirmation. If deletion is cancelled, the task remains unchanged.
- If the board is emptied after startup, both views show an informative empty state and retain their controls for creating a task.
- A task description may be empty, but the task title remains required.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide a local-only kanban experience without requiring user accounts, hosted services, or collaboration features.
- **FR-002**: Users MUST be able to create a task with a required title of 1 to 200 characters and an optional description of no more than 2,000 characters; new tasks MUST begin in the `To Do` workflow state.
- **FR-003**: Users MUST be able to view, edit, and delete tasks with an explicit confirmation before deletion.
- **FR-003a**: Task editing MUST use a modal. Cancelling the modal MUST leave the saved task unchanged; retaining unsaved modal data after cancellation is not required.
- **FR-003b**: The shared task edit modal MUST allow editing the title, description, workflow state, and tags. The numeric task identifier, creation date, and last updated date MUST be displayed as read-only fields.
- **FR-004**: Users MUST be able to move a task between the board's workflow states.
- **FR-004a**: The board MUST use exactly three fixed workflow states named `To Do`, `In Progress`, and `Done`, displayed in that order; users MUST NOT add, remove, rename, or reorder these states in this version.
- **FR-004b**: Pointer users MUST be able to move tasks between workflow states by dragging and dropping them; the application MUST also provide an accessible non-drag interaction that achieves the same result for keyboard and assistive-technology users.
- **FR-004c**: Users MUST be able to move tasks from `Done` back to `In Progress` or `To Do`; reaching `Done` MUST NOT make a task immutable or prevent it from returning to an earlier state.
- **FR-004d**: Within each workflow state, board view MUST order tasks by last updated date, with the most recently updated task first; tasks with equal last updated dates MUST be ordered by numeric task identifier. The API MUST NOT require server-side ordering for task collections; each frontend MUST apply the documented board ordering rule.
- **FR-004e**: List view MUST order all tasks by normalized task title using case-insensitive Unicode comparison, with numeric task identifier as the tie-breaker for equal normalized titles. Each frontend MUST apply this ordering.
- **FR-005**: The application MUST provide a board view that groups tasks by workflow state.
- **FR-006**: The application MUST provide a list view that shows the same tasks, with each task displaying its identifier, title, workflow state, and tags.
- **FR-006a**: Board view MUST display each task's identifier, title, workflow state, and tags. Users MUST be able to open the shared task edit modal from either view to see every task field, including description and dates.
- **FR-006b**: Users MUST be able to change a task's workflow state from list view through the shared task edit modal.
- **FR-007**: The application MUST keep every task's identifier, title, description, workflow state, creation date, last updated date, and tags identical when users switch between board and list views.
- **FR-008**: The backend MUST be authoritative for task persistence. Frontends MUST read and write task data through the backend rather than treating browser-local storage as the source of truth.
- **FR-008a**: Each task MUST contain a numeric task identifier, title, description, workflow state, creation date, last updated date, and zero or more custom tags. Task identifiers MUST be unique positive integers. Seed task identifiers MUST be fixed so both backends expose identical seed data. New identifiers MUST be randomly generated by the backend; collisions MUST be resolved by generating another identifier. Identifiers MUST be immutable and unchangeable after assignment.
- **FR-008b**: Each custom tag MUST be a unique free-form string within a task, between 1 and 50 characters inclusive. Tag comparisons MUST be case-insensitive, so `Bug` and `bug` cannot coexist on one task; the same tag MAY be used on multiple tasks. Users MUST be able to add, edit, and remove tags through the shared task edit modal.
- **FR-008c**: All task dates MUST use UTC and ISO 8601 format. The shared task edit modal MUST display every task field, including both dates. The backend MUST set the last updated date to the current UTC time whenever an accepted mutation changes the task's workflow state, tags, or any other task field. Equal timestamps are allowed at the API's timestamp precision; when timestamps are equal for board ordering, the numeric task identifier MUST be the tie-breaker.
- **FR-008d**: Each backend MUST reset its board to the same canonical seed data on every startup, including matching fixed numeric task identifiers, titles, descriptions, workflow states, UTC ISO 8601 dates, and tags. Restarting the backend process or its Docker container MUST intentionally discard all changes.
- **FR-009**: The application MUST provide clear empty, validation, saving, and failure states for the primary task workflows.
- **FR-010**: The project MUST contain a `frontend` directory with separate subdirectories for a TypeScript React implementation and a TypeScript Vue implementation.
- **FR-010a**: The project MUST contain a `frontend/shared` directory for frontend resources common to both implementations, including shared styling such as CSS and any other explicitly documented reusable presentation resources.
- **FR-011**: The project MUST contain a `backend` directory with separate subdirectories for a Java Spring Boot implementation and a Python Flask implementation.
- **FR-012**: Each frontend and backend variant MUST have its own Dockerfile within that variant's subdirectory. Each Dockerfile MUST build and start only its own variant using only documented configuration and dependencies.
- **FR-013**: Each technology variant MUST document how to run it locally, identify the assumptions or dependencies needed to connect a frontend to a backend, document its exposed local port, and document its startup command.
- **FR-014**: Equivalent variants MUST expose the same kanban concepts, the fixed workflow states `To Do`, `In Progress`, and `Done`, task operations, and view behavior so their results can be compared.
- **FR-014a**: Each frontend implementation MUST be compatible with each backend implementation, resulting in four supported frontend/backend pairings.
- **FR-014b**: Each backend implementation MUST implement the same REST API contract for the required task operations. The complete contract, including resources, operations, request and response fields, validation behavior, error responses, and status semantics, MUST be described in the project documentation.
- **FR-014c**: The React and Vue frontend implementations MUST provide an interface that is as similar as reasonably possible in layout, terminology, styling, navigation, task workflows, view behavior, feedback states, and accessibility behavior.
- **FR-014d**: Frontend-specific code MUST use resources from `frontend/shared` for common presentation concerns where practical; intentional deviations MUST be documented.
- **FR-014e**: The shared REST API contract MUST define equivalent board retrieval, task listing, task retrieval, task creation, task update, workflow-state movement, and task deletion operations for both backend implementations. It MUST define the same task fields, validation rules, identifier behavior, date behavior, successful response data, not-found behavior, and error response semantics. Task collections MUST be returned without relying on server-side ordering; each frontend MUST apply the documented board and list ordering rules. Both frontend implementations MUST complete the full task workflow using either backend without backend-specific behavior.
- **FR-014f**: The running frontend UI MUST display the currently used frontend technology and version, and the currently connected backend technology and version. This information MUST be available in both board and list views and MUST identify the actual versions used by the running variants.
- **FR-015**: User-facing interfaces MUST support semantic structure, keyboard navigation, visible focus states, meaningful labels, sufficient contrast, and responsive layouts across desktop, tablet, and mobile sizes.
- **FR-016**: The project MUST include automated tests for core task behavior, both view representations, validation or failure handling, seeded-data parity, and the local technology variants.
- **FR-016a**: Automated validation MUST verify all four frontend/backend pairings against the documented REST API contract, including at least one successful task workflow and one validation or backend-failure scenario per pairing.

### Key Entities

- **Board**: The local kanban workspace containing workflow states and its tasks.
- **Workflow State**: A named stage in the board's process, such as To Do, In Progress, or Done.
- **Task**: A unit of work containing a backend-assigned unique positive integer identifier, required title, optional description, current workflow state, UTC ISO 8601 creation date, UTC ISO 8601 last updated date, and zero or more unique free-form custom tags of 1 to 50 characters each. Seed identifiers are fixed; new identifiers are randomly generated with collision retries. The task identifier is stable, immutable, and unchangeable for the task's lifetime; the last updated date changes whenever any task field, including tags or workflow state, changes.
- **View Mode**: The selected representation of the board, either grouped board view or list view.
- **Technology Variant**: One independently runnable frontend or backend implementation used to demonstrate a specific technology choice.
- **REST API Contract**: The shared documented interface that defines how both backend implementations expose the required board and task operations to both frontend implementations.
- **Shared Frontend Resource**: A reusable presentation resource stored under `frontend/shared`, such as CSS, design tokens, icons, or common static assets, intended to keep frontend variants visually consistent.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can create a task, move it between workflow states, edit it, delete it, and confirm the result in under 3 minutes using any complete local implementation pairing.
- **SC-002**: Every canonical seed task MUST retain identical identifiers, titles, descriptions, workflow states, creation dates, last updated dates, and tags when switching between board and list views; this parity MUST hold for 100% of the canonical seed tasks.
- **SC-003**: All four technology variants can be located from the project root and started locally by following their documentation, with no hosted service required; both frontends successfully operate with both backends.
- **SC-004**: Every frontend and backend variant has its own Dockerfile, and all four Dockerfiles can be built and started using their documented configuration, dependencies, local port, and startup command.
- **SC-004a**: Both backend implementations pass the same documented REST API contract test suite, including matching operation coverage, task fields, successful responses, validation behavior, identifier and date rules, not-found behavior, and error semantics for the required operations.
- **SC-005**: A fixed end-to-end test script completes successfully in all four frontend/backend pairings on both a desktop viewport of at least 1280x720 and a mobile viewport of at least 375x667, covering task creation, modal editing, tag mutation, state movement, view switching, and deletion confirmation.
- **SC-006**: Automated validation covers 100% of the required task operations, both required view modes, canonical seed-data parity, title and description length validation, whitespace-only title handling, tag uniqueness and bounds, deletion confirmation, modal behavior, and workflow-state changes from `Done` to earlier states.
- **SC-007**: Keyboard-only users can complete the primary task workflow and switch views without encountering an unreachable control or loss of task information.

## Assumptions

- The initial release is intended for a single local user and does not synchronize data between browsers, machines, or technology variants.
- The board is reset to its seed data on every backend startup, and both backend implementations provide exactly the same seed data so evaluators see the same board regardless of backend choice.
- The workflow states are fixed to To Do, In Progress, and Done in that order for this version.
- Frontend and backend variants are expected to demonstrate equivalent behavior, while each may use technology-appropriate local conventions internally.
- The React and Vue frontends should look and behave as similarly as reasonably possible; technology-specific differences are limited to implementation details that do not alter the user experience.
- Common frontend presentation resources, including CSS, are stored under `frontend/shared` and reused by both frontend variants where practical.
- The backend is the authoritative source of persisted task data. Frontends do not use browser-local storage as an alternative source of truth.
- Task identifiers are unique positive integers. Seed identifiers are fixed; identifiers for new tasks are randomly generated by the backend and collisions are retried.
- Tags are unique within a task and compared case-insensitively. Each tag is a free-form string between 1 and 50 characters inclusive and can be added, edited, or removed in the shared task edit modal. The same tag may be used on multiple tasks.
- Task creation and last-updated dates are UTC ISO 8601 values and are displayed, along with every other task field, in the shared task edit modal.
- Persistence of task data or the selected view mode across page reloads is not required for this version.
- Drag and drop is required for pointer users, and an equivalent accessible non-drag control is required for keyboard and assistive-technology users.
- Both backend implementations implement the same REST API contract, which will be documented in the project documentation before implementation is complete.
- The API does not rely on server-side ordering; each frontend applies the documented board and list ordering rules.
- Authentication, authorization, real-time collaboration, notifications, task assignment, attachments, search, filtering, and advanced reporting are out of scope for this version.
- Container definitions are provided for local demonstration. Production/container orchestration such as Docker Compose or Kubernetes is out of scope for this version; test-runner orchestration of local processes and containers is required for the four-pairing validation matrix.
- The project documentation will identify compatible runtime versions, the supported way to run each variant, each exposed local port, and each startup command.
