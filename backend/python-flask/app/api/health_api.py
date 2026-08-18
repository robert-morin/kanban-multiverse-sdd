from flask import Blueprint, jsonify

bp = Blueprint("health_api", __name__)


@bp.route("/api/v1/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})
