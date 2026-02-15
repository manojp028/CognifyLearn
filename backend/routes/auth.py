"""
Auth API: register (student/teacher), login.
"""
from flask import Blueprint, request, jsonify
from services.auth_service import AuthService
from utils.jwt_utils import encode_token

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip()
    password = data.get("password", "")
    name = data.get("name", "").strip()
    role = data.get("role", "student")
    if role not in ("student", "teacher"):
        role = "student"
    user, err = AuthService.register(email=email, password=password, name=name, role=role)
    if err:
        return jsonify({"error": err}), 400
    token = encode_token(user["_id"], user["role"])
    return jsonify({"user": user, "token": token}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip()
    password = data.get("password", "")
    user, err = AuthService.login(email=email, password=password)
    if err:
        return jsonify({"error": err}), 401
    token = encode_token(user["_id"], user["role"])
    return jsonify({"user": user, "token": token})
