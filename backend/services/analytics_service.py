"""
Analytics aggregation: accuracy vs confidence, topic performance, progress, engagement.
"""
from datetime import datetime, timedelta
from bson import ObjectId
from models.quiz import QuizSubmission
from models.user import User
from models.base import get_db
from services.intelligence import IntelligenceEngine


class AnalyticsService:
    @staticmethod
    def accuracy_vs_confidence(user_id: str, limit: int = 100):
        col = QuizSubmission.get_collection()
        cursor = col.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
        points = []
        for doc in cursor:
            points.append({
                "accuracy": 1 if doc.get("correct") else 0,
                "confidence": doc.get("confidence", 0),
                "topic": doc.get("topic", ""),
                "date": doc.get("created_at").isoformat() if doc.get("created_at") else None,
            })
        return points

    @staticmethod
    def topic_wise_performance(user_id: str):
        col = QuizSubmission.get_collection()
        pipeline = [
            {"$match": {"user_id": user_id}},
            {"$group": {
                "_id": "$topic",
                "total": {"$sum": 1},
                "correct": {"$sum": {"$cond": ["$correct", 1, 0]}},
                "avg_confidence": {"$avg": "$confidence"},
                "misconceptions": {"$sum": {"$cond": ["$is_misconception", 1, 0]}},
            }},
            {"$project": {
                "topic": "$_id",
                "total": 1,
                "correct": 1,
                "accuracy": {"$cond": [{"$eq": ["$total", 0]}, 0, {"$divide": ["$correct", "$total"]}]},
                "avg_confidence": 1,
                "misconceptions": 1,
            }},
        ]
        return list(col.aggregate(pipeline))

    @staticmethod
    def learning_progress_over_time(user_id: str, days: int = 30):
        col = QuizSubmission.get_collection()
        since = datetime.utcnow() - timedelta(days=days)
        pipeline = [
            {"$match": {"user_id": user_id, "created_at": {"$gte": since}}},
            {"$group": {
                "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
                "attempts": {"$sum": 1},
                "correct": {"$sum": {"$cond": ["$correct", 1, 0]}},
                "avg_confidence": {"$avg": "$confidence"},
            }},
            {"$sort": {"_id": 1}},
            {"$project": {
                "date": "$_id",
                "attempts": 1,
                "correct": 1,
                "accuracy": {"$cond": [{"$eq": ["$attempts", 0]}, 0, {"$divide": ["$correct", "$attempts"]}]},
                "avg_confidence": 1,
            }},
        ]
        return list(col.aggregate(pipeline))

    @staticmethod
    def student_dashboard_stats(user_id: str):
        col = QuizSubmission.get_collection()
        total = col.count_documents({"user_id": user_id})
        if total == 0:
            return {
                "accuracy_percent": 0,
                "confidence_index": 0,
                "current_rank": None,
                "weak_topic": None,
                "streak_days": 0,
                "misconception_count": 0,
            }
        correct = col.count_documents({"user_id": user_id, "correct": True})
        agg = list(col.aggregate([
            {"$match": {"user_id": user_id}},
            {"$group": {"_id": None, "avg_conf": {"$avg": "$confidence"}}},
        ]))
        avg_conf = agg[0]["avg_conf"] if agg else 0
        misconceptions = col.count_documents({"user_id": user_id, "is_misconception": True})

        # Weak topic: lowest accuracy with at least 3 attempts
        topic_perf = AnalyticsService.topic_wise_performance(user_id)
        weak = None
        weak_acc = 1.0
        for t in topic_perf:
            if t["total"] >= 3 and t["accuracy"] < weak_acc:
                weak_acc = t["accuracy"]
                weak = t["topic"]

        # Rank: percentile among all students who have submissions (simplified)
        all_users_agg = list(col.aggregate([
            {"$group": {"_id": "$user_id", "accuracy": {"$avg": {"$cond": ["$correct", 1, 0]}}}},
        ]))
        if len(all_users_agg) > 0:
            accuracies = sorted([x["accuracy"] for x in all_users_agg], reverse=True)
            student_acc = correct / total if total else 0
            rank = next((i + 1 for i, a in enumerate(accuracies) if a <= student_acc), len(accuracies))
        else:
            rank = 1

        # Streak
        dates = [doc["created_at"] for doc in col.find({"user_id": user_id}, {"created_at": 1})]
        streak = IntelligenceEngine.compute_streak_days(dates)

        return {
            "accuracy_percent": round(100 * correct / total, 1),
            "confidence_index": round(avg_conf * 100, 1),
            "current_rank": rank,
            "weak_topic": weak or "Keep practicing to reveal",
            "streak_days": streak,
            "misconception_count": misconceptions,
        }

    @staticmethod
    def class_engagement_for_teacher(teacher_id: str):
        """
        Aggregate engagement of students (we don't have class membership; use all students with data).
        For demo: return engagement score computed from all submissions.
        """
        db = get_db()
        sub_col = QuizSubmission.get_collection()
        user_col = User.get_collection()
        student_ids = [doc["_id"] for doc in user_col.find({"role": "student"}, {"_id": 1})]
        if not student_ids:
            return {"students": [], "class_engagement_score": 0}

        student_ids_str = [str(s) for s in student_ids]
        pipeline = [
            {"$match": {"user_id": {"$in": student_ids_str}}},
            {"$group": {
                "_id": "$user_id",
                "total": {"$sum": 1},
                "correct": {"$sum": {"$cond": ["$correct", 1, 0]}},
                "avg_confidence": {"$avg": "$confidence"},
                "misconceptions": {"$sum": {"$cond": ["$is_misconception", 1, 0]}},
            }},
        ]
        agg = list(sub_col.aggregate(pipeline))
        students = []
        for a in agg:
            uid = a["_id"]
            total = a["total"]
            correct = a["correct"]
            acc = correct / total if total else 0
            dates = [d["created_at"] for d in sub_col.find({"user_id": uid}, {"created_at": 1})]
            streak = IntelligenceEngine.compute_streak_days(dates)
            eng = IntelligenceEngine.engagement_score(
                accuracy=acc,
                sessions_count=min(total, 20),
                streak_days=streak,
                avg_confidence=a.get("avg_confidence", 0),
                misconception_count=a.get("misconceptions", 0),
            )
            students.append({
                "user_id": uid,
                "accuracy": round(acc * 100, 1),
                "sessions": total,
                "streak_days": streak,
                "engagement_score": round(eng, 1),
            })
        students.sort(key=lambda x: x["engagement_score"], reverse=True)
        class_score = sum(s["engagement_score"] for s in students) / len(students) if students else 0
        return {
            "students": students[:50],
            "class_engagement_score": round(class_score, 1),
        }
