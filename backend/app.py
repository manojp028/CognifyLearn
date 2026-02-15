"""
CognifyLearn – Flask REST API entry point.
Cognitive Intelligence Driven Multiplayer Learning Platform.
"""
import os
import sys

# Ensure project root is on path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask
from flask_cors import CORS
from config import Config
from routes import register_routes
from models.quiz import Topic, QuizQuestion

app = Flask(__name__)
app.config["SECRET_KEY"] = Config.SECRET_KEY
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"], supports_credentials=True)

register_routes(app)


@app.route("/api/health", methods=["GET"])
def health():
    return {"status": "ok", "service": "CognifyLearn API"}


# Seed default topics and questions on first run
with app.app_context():
    try:
        from models.base import get_db
        get_db()
        Topic.ensure_defaults()
        QuizQuestion.ensure_defaults()
    except Exception:
        pass


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
