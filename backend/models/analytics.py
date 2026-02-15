"""
Learning events and engagement snapshots for analytics.
"""
from datetime import datetime
from .base import get_collection


class LearningEvent:
    COLLECTION = "learning_events"

    @staticmethod
    def get_collection():
        return get_collection(LearningEvent.COLLECTION)

    @staticmethod
    def log(user_id: str, event_type: str, payload: dict):
        col = LearningEvent.get_collection()
        col.insert_one({
            "user_id": user_id,
            "event_type": event_type,
            "payload": payload,
            "created_at": datetime.utcnow(),
        })


class EngagementSnapshot:
    COLLECTION = "engagement_snapshots"

    @staticmethod
    def get_collection():
        return get_collection(EngagementSnapshot.COLLECTION)

    @staticmethod
    def upsert_class(teacher_id: str, snapshot: dict):
        col = EngagementSnapshot.get_collection()
        col.update_one(
            {"teacher_id": teacher_id, "type": "class"},
            {"$set": {"data": snapshot, "updated_at": datetime.utcnow()}},
            upsert=True,
        )
