"""
Main FastAPI application for VIDYASETU-AI
Agentic Offline AI Learning Assistant
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database.database import init_db
from backend.utils.logger import get_logger
from backend.utils.offline_user import ensure_offline_user

from backend.routers import (
    auth_router,
    chat_router,
    conversation_router,
    document_router
)
    


logger = get_logger(__name__)

app = FastAPI(
    title="VIDYASETU-AI",
    description="An Agentic Offline AI Learning Assistant",
    version="1.0.0"
)

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth_router.router)
app.include_router(chat_router.router)
app.include_router(conversation_router.router)
app.include_router(document_router.router)


@app.on_event("startup")
def startup_event():
    """
    Initialize database and services
    """

    logger.info("Starting VIDYASETU-AI backend")

    try:
        init_db()
        logger.info("Database initialized successfully")

        # Provision local-only account so chat works without signup
        ensure_offline_user()
        logger.info("Offline user ready")

    except Exception as e:
        logger.error(f"Database initialization failed: {e}")


@app.get("/")
def root():
    """
    Root endpoint
    """

    return {
        "message": "VIDYASETU-AI backend is running",
        "status": "ok"
    }


@app.get("/health")
def health_check():
    """
    Health check endpoint
    """

    return {
        "status": "healthy"
    }
