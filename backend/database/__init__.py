"""
Database package for VIDYASETU-AI PRO

This module initializes the database package and exposes
important database utilities used across the backend.
"""

from .database import engine, SessionLocal, get_db
from .models import Base

__all__ = [
    "engine",
    "SessionLocal",
    "get_db",
    "Base"
]