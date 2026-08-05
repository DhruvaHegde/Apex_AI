"""
Authentication API routes for VIDYASETU-AI PRO
Handles signup and login
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.database.database import get_db
from backend.services.auth_service import AuthService
from backend.utils.schemas import SignupRequest, LoginRequest
from backend.utils.logger import get_logger
from backend.utils.offline_user import ensure_offline_user

logger = get_logger(__name__)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ============================================================
# SIGNUP
# ============================================================

@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(request: SignupRequest, db: Session = Depends(get_db)):

    try:

        result = AuthService.signup(
            db,
            request.username,
            request.email,
            request.password
        )

        return {
            "success": True,
            "message": "Signup successful",
            "data": {
                "user_id": result.id,
                "username": result.username,
                "email": result.email
            }
        }

    except ValueError as e:

        logger.warning(f"Signup failed: {e}")

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    except Exception as e:

        logger.error(f"Signup error: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Signup failed"
        )


# ============================================================
# LOGIN
# ============================================================

@router.post("/login")
async def login(request: LoginRequest, db: Session = Depends(get_db)):

    try:

        identifier = (request.identifier or request.email or request.username or "").strip()

        if not identifier:
            raise ValueError("Email or username is required")

        result = AuthService.login(
            db,
            identifier,
            request.password
        )

        return {
            "success": True,
            "message": "Login successful",
            "data": {
                "access_token": result["access_token"],
                "user_id": result["user_id"]
            }
        }

    except ValueError as e:

        logger.warning(f"Login failed: {e}")

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

    except Exception as e:

        logger.error(f"Login error: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed"
        )


# ============================================================
# OFFLINE / LOCAL LOGIN
# ============================================================

@router.post("/offline", status_code=status.HTTP_200_OK)
async def offline_login(db: Session = Depends(get_db)):
    """
    Issue a short-lived token for the built-in offline user.
    Enables zero-signup local chats.
    """

    try:
        user = ensure_offline_user(db)
        token = AuthService.create_access_token(user)

        return {
            "success": True,
            "message": "Offline mode activated",
            "data": {
                "access_token": token,
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
            },
        }

    except Exception as e:
        logger.error(f"Offline login failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Offline login failed",
        )
