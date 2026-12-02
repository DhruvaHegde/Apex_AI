from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from typing import Optional
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.models.study_session import StudySession
from app.models.learning_activity import LearningActivity
from app.services import progress_service

router = APIRouter()

class ActivityRequest(BaseModel):
    activity_type: str = Field(..., max_length=50)
    duration_seconds: int = Field(..., ge=1, le=14400) # max 4 hours per session batch
    session_id: Optional[str] = None
    subject: Optional[str] = Field(None, max_length=255)
    topic: Optional[str] = Field(None, max_length=255)

@router.post("/learning/activity")
def log_activity(
    req: ActivityRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
    started_utc = now_utc - timedelta(seconds=req.duration_seconds)

    # 1. Store study session record
    session_record = StudySession(
        user_id=current_user.id,
        started_at=started_utc,
        ended_at=now_utc,
        duration_seconds=req.duration_seconds
    )
    db.add(session_record)

    # 2. Store learning activity record
    activity_record = LearningActivity(
        user_id=current_user.id,
        activity_type=req.activity_type,
        subject=req.subject or "General",
        topic=req.topic or req.activity_type.capitalize(),
        duration_seconds=req.duration_seconds,
        created_at=now_utc
    )
    db.add(activity_record)

    db.commit()
    db.refresh(session_record)

    # 3. Synchronize snapshot for today immediately
    progress_service.sync_daily_snapshot(db, current_user.id)

    total_secs = progress_service.get_total_study_seconds(db, current_user.id)

    return {
        "status": "ok",
        "logged": True,
        "recorded_seconds": req.duration_seconds,
        "total_study_seconds": total_secs,
        "total_study_minutes": total_secs // 60
    }
