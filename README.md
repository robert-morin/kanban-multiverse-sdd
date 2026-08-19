# Kanban Multiverse SDD

This repository demonstrates the same Kanban board implemented across multiple technology stacks: Java Spring Boot, Python Flask, React, and Vue. The project emphasizes backend contract parity, shared UI behavior, and technology comparison in a local-first environment.

## Requirements

- Node.js 24 LTS
- Java 21+
- Python 3.13+
- Docker Desktop or a compatible Docker daemon
- Optional: Maven 3.9+

## Supported variants

- Backend: Spring Boot 3.3.3, Flask 3.1.x
- Frontend: React 19.x, Vue 3.x

## Quick start by pairing

### React + Spring Boot

```bash
cd backend/java-spring-boot
mvn spring-boot:run
```

```bash
cd frontend/typescript-react
npm install
VITE_PROXY_TARGET=http://127.0.0.1:8080 npm run dev -- --host 0.0.0.0 --port 3000
```

### React + Flask

```bash
cd backend/python-flask
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app wsgi run --host 0.0.0.0 --port 5000
```

```bash
cd frontend/typescript-react
npm install
VITE_PROXY_TARGET=http://127.0.0.1:5000 npm run dev -- --host 0.0.0.0 --port 3000
```

### Vue + Spring Boot

```bash
cd backend/java-spring-boot
mvn spring-boot:run
```

```bash
cd frontend/typescript-vue
npm install
VITE_PROXY_TARGET=http://127.0.0.1:8080 npm run dev -- --host 0.0.0.0 --port 3001
```

### Vue + Flask

```bash
cd backend/python-flask
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app wsgi run --host 0.0.0.0 --port 5000
```

```bash
cd frontend/typescript-vue
npm install
VITE_PROXY_TARGET=http://127.0.0.1:5000 npm run dev -- --host 0.0.0.0 --port 3001
```

## Ports

- Spring Boot: 8080
- Flask: 5000
- React: 3000
- Vue: 3001

## API contract

The canonical contract is in [specs/001-kanban-technology-showcase/contracts/openapi.yaml](specs/001-kanban-technology-showcase/contracts/openapi.yaml).

## Test tooling

- Backend tests: Maven and pytest
- Frontend tests: Vitest
- E2E tests: Playwright
- Smoke tests: PowerShell script in [tests/docker/smoke.ps1](tests/docker/smoke.ps1)
- Pairing runner: [scripts/run-pairing-tests.ps1](scripts/run-pairing-tests.ps1)
- Requirement traceability: [tests/requirement-traceability.md](tests/requirement-traceability.md)

For Phase N validation, run the frontend test suites, then use the Playwright projects for the desktop and mobile accessibility, keyboard/focus, and responsive checks:

```bash
npx playwright test -c tests/e2e/playwright.config.ts tests/e2e/phase-n.spec.ts
```

The Phase N suite uses `@axe-core/playwright` and fails on critical violations. The modal tests also verify focus enters the title field and returns to the trigger after closing.

Production frontend containers serve the React or Vue build through nginx and proxy `/api/` to the backend configured by the runtime `BACKEND_URL` environment variable. The Docker smoke suite verifies both the static shell and the API proxy for all four frontend/backend pairings.

## Success criteria

The project aims to keep all four frontend/backend pairings functionally equivalent, preserve canonical seed data, and expose accurate technology metadata in the UI.
