from flask import Flask

from app.config import ALLOWED_ORIGINS


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False
    app.config["ALLOWED_ORIGINS"] = ALLOWED_ORIGINS
    return app
