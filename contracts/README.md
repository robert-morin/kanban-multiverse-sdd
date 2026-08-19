# API Contract Fixtures

`seed-tasks.json` is the authoritative five-task startup fixture used by both backend implementations. Backends load it into an in-memory store on process start; mutations do not modify the fixture and disappear after restart.

The HTTP contract is OpenAPI 3.1 at [specs/001-kanban-technology-showcase/contracts/openapi.yaml](../specs/001-kanban-technology-showcase/contracts/openapi.yaml). Validate it with:

```powershell
npx @redocly/cli lint specs/001-kanban-technology-showcase/contracts/openapi.yaml
```

Mutation rules include bounded titles and descriptions, case-insensitive unique tags, fixed workflow states, backend-generated immutable IDs, and RFC 9457 problem details for invalid requests.