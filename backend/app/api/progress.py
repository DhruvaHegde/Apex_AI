from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services import progress_service
from app.schemas.progress import ProgressScoreResponse

router = APIRouter()

from app.core.auth import get_current_user
from app.models.user import User

from datetime import date, timedelta
from typing import Optional

@router.get("/progress", response_model=ProgressScoreResponse)
def get_user_progress(range: Optional[str] = "Week", db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    progress = progress_service.get_today_progress(db, current_user.id)
    subject_prog = progress_service.get_subject_progress(db, current_user.id)
    recs = progress_service.get_recommendations(db, current_user.id)
    weekly_activity = progress_service.get_weekly_activity(db, current_user.id)
    study_time_trend = progress_service.get_study_time_trend(db, current_user.id)
    recent_quizzes = progress_service.get_recent_quizzes(db, current_user.id)
    recent_activities = progress_service.get_recent_activities(db, current_user.id)
    recent_documents = progress_service.get_recent_documents(db, current_user.id)
    activity_dist = progress_service.get_activity_distribution(db, current_user.id)
    
    total_study_seconds = progress_service.get_total_study_seconds(db, current_user.id)
    total_study_minutes = total_study_seconds // 60
    
    today = date.today()
    today_study_seconds = progress_service.get_study_seconds_in_range(db, current_user.id, today, today)
    
    # Calculate study time for selected range
    if range == "Month":
        start_date = today - timedelta(days=29)
    elif range == "Year":
        start_date = today - timedelta(days=364)
    else:  # Default "Week"
        start_date = today - timedelta(days=6)
        
    range_study_seconds = progress_service.get_study_seconds_in_range(db, current_user.id, start_date, today)
    range_study_minutes = range_study_seconds // 60

    return {
        "user_id": progress.user_id,
        "progress_score": progress.progress_score,
        "study_minutes": progress.study_minutes,
        "total_study_seconds": total_study_seconds,
        "total_study_minutes": total_study_minutes,
        "today_study_seconds": today_study_seconds,
        "range_study_seconds": range_study_seconds,
        "range_study_minutes": range_study_minutes,
        "questions_asked": progress.questions_asked,
        "quizzes_completed": progress.quizzes_completed,
        "quiz_accuracy": progress.quiz_accuracy,
        "topics_studied": progress.topics_studied,
        "streak": progress.streak,
        "date": progress.date,
        "subject_progress": subject_prog,
        "recommendations": recs,
        "weekly_activity": weekly_activity,
        "study_time_trend": study_time_trend,
        "recent_quizzes": recent_quizzes,
        "recent_activities": recent_activities,
        "recent_documents": recent_documents,
        "activity_distribution": activity_dist
    }

