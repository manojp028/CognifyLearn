"""
API route blueprints.
"""
from flask import Blueprint
from .auth import auth_bp
from .quiz import quiz_bp
from .multiplayer import multiplayer_bp
from .analytics import analytics_bp

def register_routes(app):
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(quiz_bp, url_prefix="/api/quiz")
    app.register_blueprint(multiplayer_bp, url_prefix="/api/multiplayer")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
