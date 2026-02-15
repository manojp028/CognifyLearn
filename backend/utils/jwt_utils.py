"""
JWT creation and verification for protected routes.
"""
import jwt
from datetime import datetime, timedelta
from flask import request
from functools import wraps
from config import Config


def encode_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.utcnow() + timedelta(seconds=Config.JWT_ACCESS_EXPIRES),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(
        payload,
        Config.JWT_SECRET_KEY,
        algorithm="HS256",
    )


def decode_token(token: str) -> dict | None:
    try:
        return jwt.decode(
            token,
            Config.JWT_SECRET_KEY,
            algorithms=["HS256"],
        )
    except Exception:
        return None


def get_bearer_user():
    auth = request.headers.get("Authorization")
    if not auth or not auth.startswith("Bearer "):
        return None
    token = auth[7:]
    payload = decode_token(token)
    if not payload:
        return None
    return {"user_id": payload.get("sub"), "role": payload.get("role")}


def require_auth(f):
    @wraps(f)
    def wrapped(*args, **kwargs):
        user = get_bearer_user()
        if not user:
            return {"error": "Unauthorized", "message": "Invalid or missing token"}, 401
        return f(*args, **kwargs)
    return wrapped


def require_role(*roles):
    def decorator(f):
        @wraps(f)
        def wrapped(*args, **kwargs):
            user = get_bearer_user()
            if not user:
                return {"error": "Unauthorized", "message": "Invalid or missing token"}, 401
            if user.get("role") not in roles:
                return {"error": "Forbidden", "message": "Insufficient role"}, 403
            return f(*args, **kwargs)
        return wrapped
    return decorator
