# Research: Kanban Technology Showcase

## Decision: Pin a small, current local toolchain

- Frontends: Node.js 24 LTS, Vite, React 19.x, Vue 3.x, TypeScript 5.9.x.
- Spring backend: Java 21 and Spring Boot 4.1.x.
- Flask backend: Python 3.13 and Flask 3.1.x.
- Test tools: JUnit, pytest, Vitest, Testing Library, Playwright, and axe-core.

Rationale: Node 24 is an active LTS line, Vue's official setup recommends Vite and current Node LTS-compatible versions, React 19 is stable, Flask supports Python 3.9+, and Java 21 provides a long-lived runtime for a local showcase. Versions are pinned in each variant manifest and Dockerfile so "works locally" is reproducible.

Alternatives considered: Node 22 LTS is viable but has a shorter remaining support horizon; Spring Boot 3.x is viable but the showcase can use the current supported Spring line; Python 3.12 is viable but 3.13 is the preferred supported baseline. Avoid floating `latest` images.

## Decision: OpenAPI 3.1 is the executable shared API contract

Use `contracts/openapi.yaml` with `/api/v1`, JSON success responses, RFC 9457 problem details for errors, RFC 3339 UTC timestamps with millisecond precision and uppercase `Z`, and no server-side ordering guarantee. Both backends implement the same resource paths and response schemas, including `GET /api/v1/metadata` for backend name, framework version, and application version. Mutation requests distinguish 400 malformed/incorrect shapes, 415 unsupported content types, and 422 invalid field values. The contract suite runs against either backend URL.

Rationale: The contract is language-neutral, reviewable, usable for validation, and prevents Spring- or Flask-specific response formats from leaking to the frontends.

Alternatives considered: Separate Java and Python API documentation would permit semantic drift. `PATCH` and action-style movement endpoints add more media-type or mutation variants than this small local feature needs.

## Decision: Canonical fixture and in-memory authoritative persistence

Each backend loads [contracts/seed-tasks.json](../../../contracts/seed-tasks.json) into an in-memory store at process startup. While this load is incomplete, `GET /api/v1/health` returns `503` with `{ "status": "not_ready" }`; after the load completes it returns `200` with `{ "status": "ok" }`. An unexpected health failure returns `500`. Writes mutate that store only until process shutdown. The frontend never uses local storage as a fallback source of truth.

Rationale: This exactly matches reset-on-start behavior and keeps the comparison focused on frameworks rather than database configuration.

Alternatives considered: SQLite would introduce schema and migration differences; browser storage would violate backend authority; Docker Compose is explicitly out of scope.

## Decision: Explicit deterministic client-side ordering

Board ordering is fixed state order, then `updatedAt` descending, then numeric ID ascending. List ordering is Unicode NFC normalization followed by Unicode case folding, then numeric ID ascending. The ordering helpers and fixture cases are shared by both frontends where practical and tested independently of API collection order.

Rationale: The API specification requires frontends to own ordering, and an explicit normalization/case-folding algorithm prevents React and Vue from diverging on titles that differ by case or composed Unicode forms.

## Decision: Contract and pairing test layers

Use a shared pytest HTTP contract suite for both backend URLs; backend-native unit/API tests for framework behavior; Vitest component tests for each frontend; and Playwright tests for all four frontend/backend pairings at desktop and mobile viewports. Add keyboard workflow checks and axe-core scans. Docker tests build each image, wait for readiness, and run a smoke request.

Rationale: Matching framework-local tests alone do not prove parity. The contract suite proves backend equivalence, while the pairing matrix proves either frontend can consume either backend.

Alternatives considered: Postman/Newman is less convenient for parametrized fixtures; Cypress is viable but Playwright better supports a four-pair local matrix; snapshots alone do not prove mutation, ordering, accessibility, or failure behavior.

## Mutation timestamp rule

Every accepted create, full update, or state movement receives a fresh `updatedAt` strictly later than the previous task timestamp. Implementations should use a monotonic clock guard when the system clock does not advance at millisecond precision. `createdAt` never changes. Contract tests assert strict ordering after mutations and exact equality for the canonical seed.

## Decision: Local browser CORS

Each backend allows only the configured local frontend origins supplied through `ALLOWED_ORIGINS`. The pairing runner passes the selected frontend origin and verifies that a browser request from that origin succeeds. Wildcard origins are not used as the default.

## Decision: Pairing runner and smoke thresholds

The PowerShell runner reads the four-entry matrix, supports one-pairing and all-pairing modes, uses a 60-second readiness timeout, captures per-pairing logs, guarantees cleanup, and returns nonzero on any failed stage. A warm-process contract smoke check measures health, metadata, board, list, retrieval, create, update, move, and delete requests; every request must complete in under 1,000 milliseconds, excluding builds and cold container startup.

## Open implementation risks resolved in design

- Generated IDs are asserted positive, unique, and immutable, not compared to a fixed random value.
- Seed timestamps are exact; mutation tests assert a changed UTC `updatedAt` without relying on wall-clock equality.
- Drag-and-drop is a pointer smoke test; keyboard movement is the deterministic accessibility path.
- Frontend/backend version labels are supplied by explicit build/runtime metadata and tested against the running variant.
