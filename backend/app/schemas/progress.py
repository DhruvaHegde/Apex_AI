from pydantic import BaseModel, ConfigDict
from datetime import date
from typing import List, Optional

class SubjectProgress(BaseModel):
    subject: str
    progress: float

from typing import Any, Dict

class StudyTimeDay(BaseModel):
    day: str
    minutes: int

class RecentQuizItem(BaseModel):
    id: int
    title: str
    score: int
    date: str

class RecentActivityItem(BaseModel):
    id: int
    activity_type: str
    topic: Optional[str] = None
    subject: Optional[str] = None
    created_at: str

class RecentDocumentItem(BaseModel):
    id: int
    filename: str
    created_at: str

class ProgressScoreResponse(BaseModel):
    user_id: int
    progress_score: float
    study_minutes: int
    total_study_seconds: int = 0
    total_study_minutes: int = 0
    today_study_seconds: int = 0
    range_study_seconds: int = 0
    range_study_minutes: int = 0
    questions_asked: int
    quizzes_completed: int
    quiz_accuracy: float
    topics_studied: int
    streak: int
    date: date
    subject_progress: List[SubjectProgress] = []
    recommendations: List[str] = []
    weekly_activity: List[int] = []
    study_time_trend: List[StudyTimeDay] = []
    recent_quizzes: List[RecentQuizItem] = []
    recent_activities: List[RecentActivityItem] = []
    recent_documents: List[RecentDocumentItem] = []
    activity_distribution: Dict[str, int] = {}
    model_config = ConfigDict(from_attributes=True)

