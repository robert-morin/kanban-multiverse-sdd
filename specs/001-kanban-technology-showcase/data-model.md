# Data Model: Kanban Technology Showcase

## WorkflowState

A fixed enum with exactly three values, in display order:

1. `To Do`
2. `In Progress`
3. `Done`

Clients must not add, remove, rename, or reorder values. Unknown states received from a read path are rendered in a recoverable fallback state; writes reject unknown states.

## Task

| Field | Type | Rules |
|---|---|---|
| `id` | positive integer | Backend-assigned, unique, immutable. Seed IDs are fixed; new IDs are random with collision retry. |
| `title` | string | Required; after blank validation, 1-200 Unicode characters. |
| `description` | string | Optional; empty allowed; at most 2,000 Unicode characters. |
| `state` | `WorkflowState` | Required; new tasks start as `To Do`. |
| `createdAt` | RFC 3339 UTC string | Server-controlled and immutable. |
| `updatedAt` | RFC 3339 UTC string | Server-controlled; changes on every accepted editable-field mutation. |
| `tags` | array of strings | Zero or more; each tag is 1-50 Unicode characters and non-blank; uniqueness is case-insensitive within one task. Submitted spelling is preserved. |

### State transitions

Every state may transition to every other fixed state, including `Done` back to `To Do` or `In Progress`. A state update changes `updatedAt`.

### Mutation ownership

Create requests provide `title`, `description`, and `tags`; the backend assigns `id`, `state`, and both dates. Update requests provide all editable fields: `title`, `description`, `state`, and `tags`. ID and dates are read-only in the modal. Delete removes the task after the frontend's explicit confirmation.

## Board

A local workspace containing the fixed workflow states and zero or more tasks. `GET /api/v1/board` returns the state list and current tasks. The board endpoint is a convenience envelope; task object fields match the task collection response.

## ViewMode

One of `board` or `list`. It is frontend-only UI state and does not persist across reloads.

- Board: group by fixed state order, then `updatedAt` descending, then numeric ID ascending.
- List: sort all tasks by Unicode NFC-normalized, case-folded title, then numeric ID ascending.

## TechnologyMetadata

Frontend runtime metadata shown in both views:

| Field | Type | Rules |
|---|---|---|
| `frontendName` | string | Actual running frontend variant, such as `React`. |
| `frontendFrameworkVersion` | string | Actual frontend framework version. |
| `frontendApplicationVersion` | string | Version of the Kanban Multiverse frontend variant. |
| `backendName` | string | Actual connected backend variant, such as `Spring Boot`. |
| `backendFrameworkVersion` | string | Actual backend framework version. |
| `backendApplicationVersion` | string | Version of the Kanban Multiverse backend variant. |

Metadata is configuration supplied by the running variant, not a hard-coded generic label. Backend framework/application values come from `GET /api/v1/metadata`; frontend framework/application values come from build-time runtime configuration.

## Canonical seed

The single authoritative fixture is [contracts/seed-tasks.json](../../../contracts/seed-tasks.json). Both backend implementations and contract tests must consume or validate against it; frontend fixtures may be derived from it but must not redefine it independently.

Both backends load these exact records on startup:

| ID | Title | State | Created At | Updated At | Tags |
|---:|---|---|---|---|---|
| 101 | Plan release | To Do | 2026-01-10T09:00:00.000Z | 2026-01-10T09:00:00.000Z | planning, release |
| 205 | Fix login bug | In Progress | 2026-01-11T09:00:00.000Z | 2026-01-12T14:30:00.000Z | Bug, frontend |
| 309 | Write documentation | Done | 2026-01-09T12:00:00.000Z | 2026-01-13T16:00:00.000Z | docs |
| 412 | Review API contract | To Do | 2026-01-12T08:00:00.000Z | 2026-01-12T08:00:00.000Z | backend, API |
| 518 | Prepare demo | In Progress | 2026-01-13T10:00:00.000Z | 2026-01-13T10:00:00.000Z | demo |

Descriptions are the canonical descriptions from `spec.md`; the fixture must be duplicated only through documented test/resource generation, not independently edited in a way that can drift.
