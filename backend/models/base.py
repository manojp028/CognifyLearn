"""
MongoDB connection and base utilities.
"""
from flask import g
from pymongo import MongoClient
from config import Config


def get_db():
    if "db" not in g:
        client = MongoClient(Config.MONGODB_URI)
        g.db = client[Config.DB_NAME]
    return g.db


def get_collection(name: str):
    return get_db()[name]
