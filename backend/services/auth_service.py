"""
Authentication: registration, login, JWT creation.
"""
import bcrypt
from models.user import User


class AuthService:
    @staticmethod
    def hash_password(password: str) -> str:
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    @staticmethod
    def check_password(password: str, password_hash: str) -> bool:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))

    @staticmethod
    def register(email: str, password: str, name: str, role: str) -> tuple[dict | None, str | None]:
        if User.find_by_email(email):
            return None, "Email already registered"
        if not email or not password or not name:
            return None, "Email, password, and name are required"
        password_hash = AuthService.hash_password(password)
        user = User.create(email=email, password_hash=password_hash, name=name, role=role)
        user.pop("password_hash", None)
        return user, None

    @staticmethod
    def login(email: str, password: str) -> tuple[dict | None, str | None]:
        user = User.find_by_email(email)
        if not user:
            return None, "Invalid email or password"
        if not AuthService.check_password(password, user["password_hash"]):
            return None, "Invalid email or password"
        user.pop("password_hash", None)
        return user, None
