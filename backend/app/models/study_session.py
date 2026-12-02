from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class StudySession(Base):
    __tablename__ = "study_sessions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    started_at = Column(DateTime, index=True)
    ended_at = Column(DateTime)
    duration_seconds = Column(Integer, default=0)
    
    user = relationship("User", back_populates="study_sessions")
