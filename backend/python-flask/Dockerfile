FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY wsgi.py ./wsgi.py

ENV PORT=5000 \
    APP_VERSION=1.0.0-preview \
    FRAMEWORK_NAME=Flask \
    FRAMEWORK_VERSION=3.1.x \
    ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=5 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen('http://127.0.0.1:' + os.getenv('PORT', '5000') + '/api/v1/health').read()" || exit 1

CMD ["python", "wsgi.py"]
