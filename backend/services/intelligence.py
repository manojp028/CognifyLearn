"""
Rule-based cognitive intelligence engine.
Adaptive difficulty, misconception detection, streaks, engagement.
"""
from datetime import datetime, timedelta


class IntelligenceEngine:
    # Confidence threshold above which wrong answer = potential misconception
    MISCONCEPTION_CONFIDENCE_THRESHOLD = 0.7
    # Min difficulty 1, max 3
    MIN_DIFFICULTY = 1
    MAX_DIFFICULTY = 3

    @staticmethod
    def compute_next_difficulty(
        correct: bool,
        confidence: float,
        current_difficulty: int,
        response_time_ms: int,
    ) -> int:
        """
        Adaptive difficulty: increase when correct+confident+fast, decrease when wrong.
        """
        d = current_difficulty
        if correct:
            if confidence >= 0.7 and response_time_ms < 15000:
                d = min(IntelligenceEngine.MAX_DIFFICULTY, d + 1)
            elif confidence >= 0.5:
                pass
            else:
                d = max(IntelligenceEngine.MIN_DIFFICULTY, d - 1)
        else:
            d = max(IntelligenceEngine.MIN_DIFFICULTY, d - 1)
        return d

    @staticmethod
    def is_misconception(correct: bool, confidence: float) -> bool:
        """High confidence + wrong answer => likely misconception."""
        return (
            not correct
            and confidence >= IntelligenceEngine.MISCONCEPTION_CONFIDENCE_THRESHOLD
        )

    @staticmethod
    def get_feedback_message(
        correct: bool,
        confidence: float,
        next_difficulty: int,
        is_misconception: bool,
    ) -> str:
        if is_misconception:
            return (
                "Misconception detected: you were confident but the answer was wrong. "
                "Review this concept—we'll keep similar questions in your practice."
            )
        if correct:
            if next_difficulty > 1:
                return "Correct! Difficulty will increase next. Great focus."
            return "Correct! Keep going."
        return "Incorrect. We'll adjust difficulty so you can build mastery."

    @staticmethod
    def compute_streak_days(submission_dates: list) -> int:
        """
        Longest consecutive day streak from sorted list of dates (date strings or datetime).
        """
        if not submission_dates:
            return 0
        dates = set()
        for d in submission_dates:
            if hasattr(d, "date"):
                dates.add(d.date() if hasattr(d, "date") else d)
            else:
                try:
                    dates.add(datetime.fromisoformat(str(d).replace("Z", "+00:00")).date())
                except Exception:
                    pass
        sorted_dates = sorted(dates, reverse=True)
        streak = 0
        expect = None
        for d in sorted_dates:
            if expect is None:
                streak = 1
                expect = d
                continue
            delta = (expect - d).days
            if delta == 1:
                streak += 1
                expect = d
            else:
                break
        return streak

    @staticmethod
    def engagement_score(
        accuracy: float,
        sessions_count: int,
        streak_days: int,
        avg_confidence: float,
        misconception_count: int,
    ) -> float:
        """
        Composite engagement score 0–100 for teacher analytics.
        """
        acc_component = min(1.0, accuracy) * 35
        session_component = min(1.0, sessions_count / 20) * 25
        streak_component = min(1.0, streak_days / 7) * 20
        confidence_component = min(1.0, avg_confidence) * 15
        misconception_penalty = min(5, misconception_count) * 2
        return max(0, min(100, acc_component + session_component + streak_component + confidence_component - misconception_penalty))
