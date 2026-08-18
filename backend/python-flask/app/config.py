import os

APP_VERSION = os.getenv("APP_VERSION", "1.0.0-preview")
FRAMEWORK_NAME = os.getenv("FRAMEWORK_NAME", "Flask")
FRAMEWORK_VERSION = os.getenv("FRAMEWORK_VERSION", "3.1.x")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001")
PORT = int(os.getenv("PORT", "5000"))
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
