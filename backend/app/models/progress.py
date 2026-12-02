from sqlalchemy import Column, Integer, Date, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

class ProgressSnapshot(Base):
    __tablename__ = "progress_snapshots"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    date = Column(Date, index=True)
    study_minutes = Column(Integer, default=0)
    questions_asked = Column(Integer, default=0)
    quizzes_completed = Column(Integer, default=0)
    quiz_accuracy = Column(Float, default=0.0)
    topics_studied = Column(Integer, default=0)
    streak = Column(Integer, default=0)
    progress_score = Column(Float, default=0.0)
    
    user = relationship("User", back_populates="progress_snapshots")
