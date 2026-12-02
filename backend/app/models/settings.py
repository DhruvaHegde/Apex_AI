from sqlalchemy import Column, Integer, String, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime
import enum

class ThemeEnum(str, enum.Enum):
    light = "light"
    dark = "dark"
    system = "system"

class UserSettings(Base):
    __tablename__ = "user_settings"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    theme = Column(Enum(ThemeEnum), default=ThemeEnum.system)
    language = Column(String(50), default="en")
    response_length = Column(String(50), default="Detailed")
    learning_level = Column(String(50), default="Undergraduate")
    selected_model = Column(String(100), default="default")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="settings")
