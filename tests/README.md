# Test Suite Overview

This repository uses layered validation to verify the showcase across backends, frontends, and E2E scenarios.

## Contract tests

```bash
pytest tests/contract/test_api_contract.py --backend-url http://localhost:8080
pytest tests/contract/test_api_contract.py --backend-url http://localhost:5000
```

## Backend tests

### Spring Boot

```bash
cd backend/java-spring-boot
mvn test
```

### Flask

```bash
cd backend/python-flask
python -m pytest
```

## Frontend tests

```bash
cd frontend/typescript-react
npm test

cd ../typescript-vue
npm test
```

## End-to-end tests

```bash
npm install
npx playwright test -c tests/e2e/playwright.config.ts
```

Phase N accessibility, keyboard/focus, and responsive checks:

```bash
npx playwright test -c tests/e2e/playwright.config.ts tests/e2e/phase-n.spec.ts
```

The configured desktop (`1280x720`) and mobile (`375x667`) projects run the same checks. The accessibility assertion uses `@axe-core/playwright` and fails on critical violations.

## Docker smoke tests

```powershell
powershell -ExecutionPolicy Bypass -File "tests/docker/smoke.ps1"
```

See [requirement-traceability.md](requirement-traceability.md) for the mapping from every functional requirement and success criterion to its validation evidence.
