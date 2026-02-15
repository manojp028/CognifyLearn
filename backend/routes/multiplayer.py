"""
Multiplayer API: create room, join room, submit score, leaderboard.
"""
from flask import Blueprint, request, jsonify
from bson import ObjectId
from models.room import Room, RoomScore
from models.user import User
from utils.jwt_utils import require_auth, get_bearer_user

multiplayer_bp = Blueprint("multiplayer", __name__)


@multiplayer_bp.route("/rooms", methods=["POST"])
@require_auth
def create_room():
    user = get_bearer_user()
    data = request.get_json() or {}
    name = data.get("name", "My Room").strip() or "My Room"
    max_participants = int(data.get("max_participants", 10))
    room = Room.create(creator_id=user["user_id"], name=name, max_participants=max_participants)
    return jsonify({
        "room": {
            "id": room["_id"],
            "code": room["code"],
            "name": room["name"],
            "max_participants": room["max_participants"],
        },
    }), 201


@multiplayer_bp.route("/rooms/join", methods=["POST"])
@require_auth
def join_room():
    user = get_bearer_user()
    data = request.get_json() or {}
    code = (data.get("code") or "").strip().upper()
    if not code:
        return jsonify({"error": "Room code required"}), 400
    room = Room.find_by_code(code)
    if not room:
        return jsonify({"error": "Room not found or closed"}), 404
    added = Room.add_participant(room["_id"], user["user_id"])
    if not added:
        return jsonify({"error": "Already in room or room full"}), 400
    return jsonify({
        "room": {
            "id": room["_id"],
            "code": room["code"],
            "name": room["name"],
        },
    })


@multiplayer_bp.route("/rooms/<room_id>/score", methods=["POST"])
@require_auth
def submit_score(room_id):
    user = get_bearer_user()
    data = request.get_json() or {}
    score = int(data.get("score", 0))
    u = User.find_by_id(user["user_id"])
    name = (u.get("name") or "Student") if u else "Student"
    room = Room.find_by_id(room_id)
    if not room:
        return jsonify({"error": "Room not found"}), 404
    RoomScore.submit(room_id=room_id, user_id=user["user_id"], score=score, user_name=name)
    return jsonify({"success": True, "score": score})


@multiplayer_bp.route("/rooms/<room_id>/leaderboard", methods=["GET"])
@require_auth
def leaderboard(room_id):
    limit = request.args.get("limit", type=int) or 20
    rows = RoomScore.leaderboard(room_id, limit=limit)
    out = []
    for i, r in enumerate(rows):
        out.append({
            "rank": i + 1,
            "user_id": r.get("user_id"),
            "user_name": r.get("user_name"),
            "score": r.get("score", 0),
        })
    return jsonify({"leaderboard": out})
