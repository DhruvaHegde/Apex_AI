import pytest
from sqlalchemy.orm import Session
from datetime import datetime, date, timedelta
from app.models.user import User
from app.models.learning_activity import LearningActivity
from app.models.study_session import StudySession
from app.models.quiz import Quiz
from app.models.quiz_attempt import QuizAttempt
from app.models.message import Message, RoleEnum
from app.models.conversation import Conversation
from app.services import progress_service

def test_progress_calculation(db_session: Session):
    # Setup User
    import uuid
    email = f"test_{uuid.uuid4()}@example.com"
    user = User(email=email, name="Test")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    # 1. Study Session
    # Simulate a 30 min session today
    today_dt = datetime.combine(date.today(), datetime.min.time()) + timedelta(hours=10)
    sess = StudySession(user_id=user.id, started_at=today_dt, ended_at=today_dt + timedelta(minutes=30), duration_seconds=1800)
    db_session.add(sess)

    # 2. Questions (Chat)
    conv = Conversation(user_id=user.id, title="Test")
    db_session.add(conv)
    db_session.commit()
    db_session.refresh(conv)

    msg1 = Message(conversation_id=conv.id, role=RoleEnum.user, content="What is AI?", created_at=today_dt)
    msg2 = Message(conversation_id=conv.id, role=RoleEnum.user, content="Explain OOP.", created_at=today_dt)
    db_session.add_all([msg1, msg2])

    # 3. Quiz Attempts
    quiz = Quiz(title="CS Basics", subject="Computer Science")
    db_session.add(quiz)
    db_session.commit()
    db_session.refresh(quiz)

    attempt = QuizAttempt(quiz_id=quiz.id, user_id=user.id, score=80, correct_answers=8, wrong_answers=2, completed_at=today_dt)
    db_session.add(attempt)

    # 4. Learning Activity (Topics)
    act1 = LearningActivity(user_id=user.id, activity_type="study", subject="Computer Science", topic="AI", created_at=today_dt)
    act2 = LearningActivity(user_id=user.id, activity_type="study", subject="Mathematics", topic="Algebra", created_at=today_dt)
    db_session.add_all([act1, act2])
    db_session.commit()

    # Sync and verify Progress
    snap = progress_service.sync_daily_snapshot(db_session, user.id)
    
    assert snap.study_minutes == 30
    assert snap.questions_asked == 2
    assert snap.quizzes_completed == 1
    assert snap.quiz_accuracy == 80.0
    assert snap.topics_studied == 2
    assert snap.streak == 1
    assert snap.progress_score > 0

    # Test Subject Progress
    subjects = progress_service.get_subject_progress(db_session, user.id)
    assert len(subjects) == 2
    
    # Test Recommendations
    recs = progress_service.get_recommendations(db_session, user.id)
    assert len(recs) > 0
