import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.settings import UserSettings
from app.models.progress import ProgressSnapshot
from datetime import date, timedelta

def run_seed():
    db = SessionLocal()
    try:
        # Create user
        user = db.query(User).filter(User.email == "demo@student.local").first()
        if not user:
            user = User(name="Demo Student", email="demo@student.local", preferred_language="en")
            db.add(user)
            db.commit()
            db.refresh(user)

        # Create settings
        if not user.settings:
            settings = UserSettings(user_id=user.id)
            db.add(settings)
        
        # Create progress snapshot
        snap = db.query(ProgressSnapshot).filter(ProgressSnapshot.user_id == user.id, ProgressSnapshot.date == date.today()).first()
        if not snap:
            snap = ProgressSnapshot(
                user_id=user.id,
                date=date.today(),
                study_minutes=45,
                questions_asked=12,
                quizzes_completed=2,
                quiz_accuracy=85.5,
                topics_studied=4,
                streak=5,
                progress_score=75.0
            )
            db.add(snap)
            
        db.commit()
        print("Seed completed successfully.")
    except Exception as e:
        print(f"Seed failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
