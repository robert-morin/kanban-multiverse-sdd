# Requirement Traceability

This matrix maps the functional requirements and success criteria in [spec.md](../specs/001-kanban-technology-showcase/spec.md) to executable validation and implementation evidence.

| Requirement | Validation evidence |
|---|---|
| FR-001, FR-001a | [tests/contract/test_api_contract.py](contract/test_api_contract.py), variant Dockerfiles, and [scripts/run-pairing-tests.ps1](../scripts/run-pairing-tests.ps1) |
| FR-002, FR-008b | Backend native tests, shared contract fixtures, and frontend modal tests |
| FR-003, FR-003a, FR-003b | React/Vue `TaskModal` tests and Playwright workflow coverage |
| FR-004, FR-004b, FR-004c | Board ordering tests, `KeyboardStateControl` tests, and Playwright movement coverage |
| FR-004d, FR-004e, FR-006, FR-007 | React/Vue ordering utilities, parity tests, and shared ordering fixtures |
| FR-005, FR-005a, FR-005b | Frontend board/list components and view parity tests |
| FR-008, FR-008a, FR-008c, FR-008d | Backend seed parity tests, timestamp tests, and fresh-process contract checks |
| FR-009, FR-015 | [tests/e2e/phase-n.spec.ts](e2e/phase-n.spec.ts), semantic controls, keyboard tests, and responsive CSS |
| FR-010 through FR-014f | Variant READMEs, OpenAPI contract, Docker smoke tests, metadata tests, and pairing matrix |
| FR-016, FR-016a | [tests/e2e/kanban.spec.ts](e2e/kanban.spec.ts), pairing runner, and backend/frontend test suites |
| SC-001 | Playwright create, move, edit, and delete workflow per pairing |
| SC-002 | Canonical seed parity assertions in both backends and frontend views |
| SC-003 | Root and variant README startup instructions |
| SC-004, SC-004a | [tests/docker/smoke.ps1](docker/smoke.ps1) and backend contract tests |
| SC-005 | Playwright desktop/mobile projects and four-entry pairing matrix |
| SC-006 | Validation, tags, deletion, empty-state, backend-failure, and state-transition tests |
| SC-007 | Keyboard state-control tests, Phase N keyboard/focus test, and Playwright keyboard workflows |

## Phase N Verification Record

- Accessibility: axe-core checks critical violations for both Playwright viewport projects.
- Keyboard and focus: modal focus entry and focus return are implemented in both frontends; primary workflows use semantic buttons, labels, and selects.
- Responsive layout: Playwright checks the mobile viewport for document and modal overflow; the configured projects cover desktop and mobile, while tablet CSS is covered by shared responsive rules.
- Documentation: startup, contract, smoke, traceability, and quickstart documents link to their current commands and artifacts.