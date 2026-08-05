"""
Database connection setup for VIDYASETU-AI PRO

Handles:
- SQLAlchemy engine
- Session creation
- Database initialization
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.database.models import Base


# SQLite database URL
DATABASE_URL = "sqlite:///./database/vidyasetu.db"


# Create SQLAlchemy engine
engine = create_engine(
    DATABASE_URL,
    connect_args={
        "check_same_thread": False,
        "timeout": 30
    },
    pool_pre_ping=True,
)


# Create session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def init_db():
    """
    Initialize database and create tables
    """

    Base.metadata.create_all(bind=engine)


def get_db():
    """
    Dependency for FastAPI routes

    Provides a database session and ensures
    it closes after request completes.
    """

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()