FROM python:3.13-slim

WORKDIR /app

COPY backend/python-flask/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/python-flask/app ./app
COPY backend/python-flask/wsgi.py ./wsgi.py
COPY contracts/seed-tasks.json ./contracts/seed-tasks.json

ENV PORT=5000 \
    APP_VERSION=1.0.0-preview \
    FRAMEWORK_NAME=Flask \
    FRAMEWORK_VERSION=3.1.x \
    ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001 \
    SEED_TASKS_PATH=/app/contracts/seed-tasks.json

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=5 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen('http://127.0.0.1:' + os.getenv('PORT', '5000') + '/api/v1/health').read()" || exit 1

CMD ["python", "wsgi.py"]
