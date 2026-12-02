import os
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
from app.services.ollama_service import OllamaService

router = APIRouter()

@router.get("/health")
async def health_check(db: Session = Depends(get_db)):
    db_status = "disconnected"
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        pass

    ollama_health = await OllamaService.check_health()

    overall_status = "ok" if db_status == "connected" else "error"

    return {
        "status": overall_status,
        "application": "Apex AI",
        "mode": "offline",
        "database": "mysql",
        "database_status": db_status,
        "ai_engine": ollama_health["engine_status"],
        "model_status": ollama_health["model_status"],
        "model_name": os.getenv("OLLAMA_MODEL", "llama3.2:latest")
    }
