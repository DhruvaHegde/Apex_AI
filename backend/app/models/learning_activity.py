from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime

class LearningActivity(Base):
    __tablename__ = "learning_activities"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    activity_type = Column(String(50), index=True) # chat, study, quiz, document, translation, learning
    subject = Column(String(255))
    topic = Column(String(255))
    duration_seconds = Column(Integer, default=0)
    metadata_json = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    user = relationship("User", back_populates="learning_activities")
