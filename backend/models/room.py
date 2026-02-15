"""
Multiplayer rooms, participants, and scores.
"""
from datetime import datetime
from bson import ObjectId
from .base import get_collection


class Room:
    COLLECTION = "rooms"

    @staticmethod
    def get_collection():
        return get_collection(Room.COLLECTION)

    @staticmethod
    def create(creator_id: str, name: str, max_participants: int = 10) -> dict:
        col = Room.get_collection()
        doc = {
            "creator_id": creator_id,
            "name": name,
            "max_participants": max_participants,
            "code": _generate_room_code(),
            "status": "open",
            "created_at": datetime.utcnow(),
            "participant_ids": [creator_id],
        }
        col.insert_one(doc)
        doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def find_by_code(code: str) -> dict | None:
        col = Room.get_collection()
        doc = col.find_one({"code": code.upper(), "status": "open"})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def find_by_id(room_id: str) -> dict | None:
        col = Room.get_collection()
        try:
            doc = col.find_one({"_id": ObjectId(room_id)})
            if doc:
                doc["_id"] = str(doc["_id"])
            return doc
        except Exception:
            return None

    @staticmethod
    def add_participant(room_id: str, user_id: str) -> bool:
        col = Room.get_collection()
        r = col.find_one({"_id": ObjectId(room_id)})
        if not r or user_id in r.get("participant_ids", []):
            return False
        if len(r.get("participant_ids", [])) >= r.get("max_participants", 10):
            return False
        col.update_one(
            {"_id": ObjectId(room_id)},
            {"$addToSet": {"participant_ids": user_id}}
        )
        return True


def _generate_room_code():
    import random
    import string
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


class RoomScore:
    COLLECTION = "room_scores"

    @staticmethod
    def get_collection():
        return get_collection(RoomScore.COLLECTION)

    @staticmethod
    def submit(room_id: str, user_id: str, score: int, user_name: str) -> dict:
        col = RoomScore.get_collection()
        doc = {
            "room_id": room_id,
            "user_id": user_id,
            "user_name": user_name,
            "score": score,
            "submitted_at": datetime.utcnow(),
        }
        col.insert_one(doc)
        doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def leaderboard(room_id: str, limit: int = 20):
        col = RoomScore.get_collection()
        pipeline = [
            {"$match": {"room_id": room_id}},
            {"$sort": {"score": -1}},
            {"$limit": limit},
        ]
        results = list(col.aggregate(pipeline))
        for r in results:
            r["_id"] = str(r["_id"])
        return results


class RoomParticipant:
    """
    Stores participants separately for analytics, attendance,
    and multiplayer tracking.
    """
    COLLECTION = "room_participants"

    @staticmethod
    def get_collection():
        return get_collection(RoomParticipant.COLLECTION)

    @staticmethod
    def add(room_id: str, user_id: str, user_name: str) -> dict:
        col = RoomParticipant.get_collection()
        doc = {
            "room_id": room_id,
            "user_id": user_id,
            "user_name": user_name,
            "joined_at": datetime.utcnow(),
        }
        col.insert_one(doc)
        doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def list_by_room(room_id: str) -> list:
        col = RoomParticipant.get_collection()
        participants = list(col.find({"room_id": room_id}))
        for p in participants:
            p["_id"] = str(p["_id"])
        return participants
