"""
Offline user helper for single-device use.
Creates or returns a local fallback account so the app works without manual signup.
"""

import os
from typing import Optional

from sqlalchemy.orm import Session

from backend.database.crud import UserCRUD
from backend.database.database import SessionLocal
from backend.services.auth_service import AuthService
from backend.utils.logger import get_logger

logger = get_logger(__name__)

OFFLINE_USERNAME = os.getenv("OFFLINE_USERNAME", "offline")
OFFLINE_EMAIL = os.getenv("OFFLINE_EMAIL", "offline@local")
OFFLINE_PASSWORD = os.getenv("OFFLINE_PASSWORD", "offline-mode")


def ensure_offline_user(db: Optional[Session] = None):
    """
    Guarantee a fallback offline user exists.
    Reuses provided session when given; otherwise manages its own.
    """

    owns_session = False
    session = db

    if session is None:
        session = SessionLocal()
        owns_session = True

    try:
        user = UserCRUD.get_by_email(session, OFFLINE_EMAIL)
        if user:
            return user

        user = UserCRUD.create(
            db=session,
            username=OFFLINE_USERNAME,
            email=OFFLINE_EMAIL,
            password_hash=AuthService.hash_password(OFFLINE_PASSWORD),
        )

        logger.info("Created offline fallback user (id=%s)", user.id)
        return user

    except Exception as exc:  # pragma: no cover - defensive logging
        logger.error("Unable to ensure offline user: %s", exc)
        raise

    finally:
        if owns_session and session:
            session.close()
