from flask import Flask


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False
    app.config["ALLOWED_ORIGINS"] = "http://localhost:3000,http://localhost:3001"
    return app
