"""
Quiz questions, submissions, and topic metadata.
"""
from datetime import datetime
from .base import get_collection


class Topic:
    COLLECTION = "topics"

    @staticmethod
    def get_collection():
        return get_collection(Topic.COLLECTION)

    @staticmethod
    def ensure_defaults():
        col = Topic.get_collection()
        if col.count_documents({}) == 0:
            for t in ["Algebra", "Geometry", "Physics", "Chemistry", "Logic", "Data Structures"]:
                col.insert_one({"name": t, "created_at": datetime.utcnow()})


class QuizQuestion:
    COLLECTION = "quiz_questions"

    @staticmethod
    def get_collection():
        return get_collection(QuizQuestion.COLLECTION)

    @staticmethod
    def ensure_defaults():
        col = QuizQuestion.get_collection()
        if col.count_documents({}) == 0:
            seed = [
                {"topic": "Algebra", "difficulty": 1, "question": "What is 2x + 3 = 9?", "options": ["x = 2", "x = 3", "x = 4", "x = 6"], "correct_index": 1},
                {"topic": "Algebra", "difficulty": 2, "question": "Solve: 3(x - 2) = 12", "options": ["x = 4", "x = 6", "x = 8", "x = 10"], "correct_index": 1},
                {"topic": "Geometry", "difficulty": 1, "question": "Sum of angles in a triangle?", "options": ["90°", "180°", "270°", "360°"], "correct_index": 1},
                {"topic": "Physics", "difficulty": 1, "question": "Unit of force?", "options": ["Joule", "Newton", "Watt", "Pascal"], "correct_index": 1},
                {"topic": "Logic", "difficulty": 1, "question": "If A implies B, and B is false, then A is?", "options": ["True", "False", "Unknown", "Both"], "correct_index": 1},
                {"topic": "Data Structures", "difficulty": 1, "question": "LIFO structure?", "options": ["Queue", "Stack", "Array", "Tree"], "correct_index": 1},
                {"topic": "Algebra", "difficulty": 3, "question": "Factor: x² - 4", "options": ["(x-2)(x+2)", "(x-4)(x+1)", "(x-1)(x+4)", "x(x-4)"], "correct_index": 0},
                {"topic": "Geometry", "difficulty": 2, "question": "Area of circle radius r?", "options": ["2πr", "πr²", "πr", "r²"], "correct_index": 1},
            ]
            for q in seed:
                q["created_at"] = datetime.utcnow()
                col.insert_one(q)


class QuizSubmission:
    COLLECTION = "quiz_submissions"

    @staticmethod
    def get_collection():
        return get_collection(QuizSubmission.COLLECTION)

    @staticmethod
    def create(user_id: str, question_id: str, topic: str, difficulty: int,
               answer_index: int, correct_index: int, confidence: float,
               response_time_ms: int, next_difficulty: int, is_misconception: bool) -> dict:
        col = QuizSubmission.get_collection()
        doc = {
            "user_id": user_id,
            "question_id": question_id,
            "topic": topic,
            "difficulty": difficulty,
            "answer_index": answer_index,
            "correct_index": correct_index,
            "correct": answer_index == correct_index,
            "confidence": confidence,
            "response_time_ms": response_time_ms,
            "next_difficulty": next_difficulty,
            "is_misconception": is_misconception,
            "created_at": datetime.utcnow(),
        }
        col.insert_one(doc)
        doc["_id"] = str(doc["_id"])
        return doc
