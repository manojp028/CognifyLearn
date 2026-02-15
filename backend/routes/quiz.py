"""
Quiz API: get question, submit answer (answer, confidence, response time),
adaptive difficulty, misconception detection.
"""
from flask import Blueprint, request, jsonify
from bson import ObjectId
from models.quiz import QuizQuestion, QuizSubmission, Topic
from services.intelligence import IntelligenceEngine
from utils.jwt_utils import require_auth, get_bearer_user

quiz_bp = Blueprint("quiz", __name__)


@quiz_bp.route("/questions", methods=["GET"])
@require_auth
def get_questions():
    """Return one random question for the quiz (optional topic/difficulty query)."""
    Topic.ensure_defaults()
    QuizQuestion.ensure_defaults()
    topic = request.args.get("topic")
    difficulty = request.args.get("difficulty", type=int)
    col = QuizQuestion.get_collection()
    q = {}
    if topic:
        q["topic"] = topic
    if difficulty is not None and 1 <= difficulty <= 3:
        q["difficulty"] = difficulty
    doc = col.aggregate([{"$match": q}, {"$sample": {"size": 1}}])
    doc = list(doc)
    if not doc:
        doc = list(col.aggregate([{"$sample": {"size": 1}}]))
    if not doc:
        return jsonify({"error": "No questions available"}), 404
    d = doc[0]
    d["_id"] = str(d["_id"])
    # Don't send correct_index to client
    out = {
        "id": d["_id"],
        "topic": d.get("topic"),
        "difficulty": d.get("difficulty", 1),
        "question": d.get("question"),
        "options": d.get("options", []),
    }
    return jsonify(out)


@quiz_bp.route("/submit", methods=["POST"])
@require_auth
def submit():
    """
    Body: question_id, answer_index (0-based), confidence (0-1), response_time_ms.
    Returns: correct, next_difficulty, feedback, is_misconception.
    """
    user = get_bearer_user()
    data = request.get_json() or {}
    question_id = data.get("question_id")
    answer_index = data.get("answer_index", 0)
    confidence = float(data.get("confidence", 0.5))
    response_time_ms = int(data.get("response_time_ms", 0))
    if not question_id:
        return jsonify({"error": "question_id required"}), 400
    col = QuizQuestion.get_collection()
    try:
        qdoc = col.find_one({"_id": ObjectId(question_id)})
    except Exception:
        return jsonify({"error": "Invalid question_id"}), 400
    if not qdoc:
        return jsonify({"error": "Question not found"}), 404
    correct_index = qdoc.get("correct_index", 0)
    difficulty = qdoc.get("difficulty", 1)
    topic = qdoc.get("topic", "")
    correct = answer_index == correct_index
    is_misconception = IntelligenceEngine.is_misconception(correct, confidence)
    next_difficulty = IntelligenceEngine.compute_next_difficulty(
        correct=correct,
        confidence=confidence,
        current_difficulty=difficulty,
        response_time_ms=response_time_ms,
    )
    feedback = IntelligenceEngine.get_feedback_message(
        correct=correct,
        confidence=confidence,
        next_difficulty=next_difficulty,
        is_misconception=is_misconception,
    )
    QuizSubmission.create(
        user_id=user["user_id"],
        question_id=question_id,
        topic=topic,
        difficulty=difficulty,
        answer_index=answer_index,
        correct_index=correct_index,
        confidence=confidence,
        response_time_ms=response_time_ms,
        next_difficulty=next_difficulty,
        is_misconception=is_misconception,
    )
    return jsonify({
        "correct": correct,
        "correct_index": correct_index,
        "next_difficulty": next_difficulty,
        "feedback": feedback,
        "is_misconception": is_misconception,
    })


@quiz_bp.route("/topics", methods=["GET"])
def topics():
    Topic.ensure_defaults()
    col = Topic.get_collection()
    return jsonify({"topics": [t["name"] for t in col.find({}, {"name": 1})]})
