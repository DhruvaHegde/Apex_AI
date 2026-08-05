"""
Authentication service for VIDYASETU-AI PRO
"""

import hashlib
import os
import secrets
from datetime import datetime, timedelta
from jose import jwt

from sqlalchemy.orm import Session

from backend.database.crud import UserCRUD, SessionCRUD
from backend.utils.logger import get_logger

logger = get_logger(__name__)

JWT_SECRET = os.getenv("VIDYASETU_JWT_SECRET", "vidyasetu-local-dev-secret")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24


class AuthService:

    @staticmethod
    def create_access_token(user):

        expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS)
        payload = {
            "sub": str(user.id),
            "user_id": user.id,
            "username": user.username,
            "email": user.email,
            "exp": expires_at
        }

        return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

    @staticmethod
    def hash_password(password: str):

        return hashlib.sha256(password.encode()).hexdigest()

    @staticmethod
    def verify_password(password: str, password_hash: str):

        return hashlib.sha256(password.encode()).hexdigest() == password_hash

    @staticmethod
    def signup(db: Session, username: str, email: str, password: str):

        existing_user = UserCRUD.get_by_email(db, email)

        if existing_user:
            raise ValueError("Email already registered")

        password_hash = AuthService.hash_password(password)

        user = UserCRUD.create(
            db=db,
            username=username,
            email=email,
            password_hash=password_hash
        )

        return user

    @staticmethod
    def login(db: Session, identifier: str, password: str):

        normalized = (identifier or "").strip()

        # Try both email and username so users can sign in with either
        user = UserCRUD.get_by_email(db, normalized) or UserCRUD.get_by_username(db, normalized)

        if not user:
            raise ValueError("Invalid credentials")

        if not AuthService.verify_password(password, user.password_hash):
            raise ValueError("Invalid credentials")

        access_token = AuthService.create_access_token(user)
        refresh_token = secrets.token_hex(32)

        expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS)

        SessionCRUD.create(
            db,
            user.id,
            access_token,
            refresh_token,
            expires_at
        )

        return {
            "access_token": access_token,
            "user_id": user.id
        }
