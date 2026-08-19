# Flask backend

This directory is the Python Flask variant for the Kanban Multiverse showcase.

## Requirements

- Python 3.13+
- pip

## Local run

```bash
cd backend/python-flask
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app wsgi run --debug --port 5000
```

The application runs on http://localhost:5000 by default.

## Configuration

Example local CORS configuration:

```bash
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

## Notes

- This variant is intended for local showcase use only.
- It resets to the canonical seed data on startup.
- Frontends may connect through the shared `/api/v1` contract.
