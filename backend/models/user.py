"""
User model and schema for students and teachers.
"""
from datetime import datetime
from .base import get_collection


class User:
    COLLECTION = "users"
    ROLE_STUDENT = "student"
    ROLE_TEACHER = "teacher"

    @staticmethod
    def get_collection():
        return get_collection(User.COLLECTION)

    @staticmethod
    def create(email: str, password_hash: str, name: str, role: str) -> dict:
        col = User.get_collection()
        doc = {
            "email": email.lower().strip(),
            "password_hash": password_hash,
            "name": name.strip(),
            "role": role if role in (User.ROLE_STUDENT, User.ROLE_TEACHER) else User.ROLE_STUDENT,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        col.insert_one(doc)
        doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def find_by_email(email: str) -> dict | None:
        col = User.get_collection()
        doc = col.find_one({"email": email.lower().strip()})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc

    @staticmethod
    def find_by_id(user_id: str) -> dict | None:
        from bson import ObjectId
        col = User.get_collection()
        try:
            doc = col.find_one({"_id": ObjectId(user_id)})
            if doc:
                doc["_id"] = str(doc["_id"])
            return doc
        except Exception:
            return None
