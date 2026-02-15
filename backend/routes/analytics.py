"""
Analytics API: accuracy vs confidence, topic performance, progress, class engagement.
"""
from flask import Blueprint, request, jsonify
from services.analytics_service import AnalyticsService
from utils.jwt_utils import require_auth, get_bearer_user, require_role

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/accuracy-confidence", methods=["GET"])
@require_auth
def accuracy_confidence():
    user = get_bearer_user()
    limit = request.args.get("limit", type=int) or 100
    data = AnalyticsService.accuracy_vs_confidence(user["user_id"], limit=limit)
    return jsonify({"data": data})


@analytics_bp.route("/topic-performance", methods=["GET"])
@require_auth
def topic_performance():
    user = get_bearer_user()
    data = AnalyticsService.topic_wise_performance(user["user_id"])
    return jsonify({"data": data})


@analytics_bp.route("/progress", methods=["GET"])
@require_auth
def progress():
    user = get_bearer_user()
    days = request.args.get("days", type=int) or 30
    data = AnalyticsService.learning_progress_over_time(user["user_id"], days=days)
    return jsonify({"data": data})


@analytics_bp.route("/dashboard", methods=["GET"])
@require_auth
def dashboard():
    user = get_bearer_user()
    stats = AnalyticsService.student_dashboard_stats(user["user_id"])
    return jsonify(stats)


@analytics_bp.route("/teacher/engagement", methods=["GET"])
@require_role("teacher")
def teacher_engagement():
    user = get_bearer_user()
    data = AnalyticsService.class_engagement_for_teacher(user["user_id"])
    return jsonify(data)


@analytics_bp.route("/teacher/student/<student_id>/accuracy-confidence", methods=["GET"])
@require_role("teacher")
def teacher_student_accuracy_confidence(student_id):
    limit = request.args.get("limit", type=int) or 100
    data = AnalyticsService.accuracy_vs_confidence(student_id, limit=limit)
    return jsonify({"data": data})


@analytics_bp.route("/teacher/student/<student_id>/topic-performance", methods=["GET"])
@require_role("teacher")
def teacher_student_topic_performance(student_id):
    data = AnalyticsService.topic_wise_performance(student_id)
    return jsonify({"data": data})


@analytics_bp.route("/teacher/student/<student_id>/progress", methods=["GET"])
@require_role("teacher")
def teacher_student_progress(student_id):
    days = request.args.get("days", type=int) or 30
    data = AnalyticsService.learning_progress_over_time(student_id, days=days)
    return jsonify({"data": data})
