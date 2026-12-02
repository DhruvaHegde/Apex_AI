from sqlalchemy.orm import Session
from app.models.progress import ProgressSnapshot
from app.models.learning_activity import LearningActivity
from app.models.quiz_attempt import QuizAttempt
from app.models.study_session import StudySession
from app.models.message import Message
from datetime import date, datetime, timedelta
from sqlalchemy import func

def get_total_study_seconds(db: Session, user_id: int) -> int:
    """Return total accumulated study duration in seconds across all sessions for the user."""
    total_secs = db.query(func.sum(StudySession.duration_seconds)).filter(
        StudySession.user_id == user_id
    ).scalar() or 0
    return int(total_secs)

def get_study_seconds_in_range(db: Session, user_id: int, start_date: date, end_date: date) -> int:
    """Return total study duration in seconds within a date range (inclusive)."""
    start_dt = datetime.combine(start_date, datetime.min.time())
    end_dt = datetime.combine(end_date, datetime.max.time())
    range_secs = db.query(func.sum(StudySession.duration_seconds)).filter(
        StudySession.user_id == user_id,
        StudySession.started_at >= start_dt,
        StudySession.started_at <= end_dt
    ).scalar() or 0
    return int(range_secs)

def sync_daily_snapshot(db: Session, user_id: int):
    today = date.today()
    today_dt = datetime.combine(today, datetime.min.time())
    
    # 1. Study minutes today (sum from study sessions started today)
    today_study_secs = db.query(func.sum(StudySession.duration_seconds)).filter(
        StudySession.user_id == user_id,
        StudySession.started_at >= today_dt
    ).scalar() or 0
    study_minutes = today_study_secs // 60

    # 2. Questions asked (user messages today)
    from app.models.conversation import Conversation
    questions_asked = db.query(func.count(Message.id)).join(Conversation).filter(
        Conversation.user_id == user_id,
        Message.role == "user",
        Message.created_at >= today_dt
    ).scalar() or 0

    # 3. Quizzes completed & Accuracy
    quiz_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user_id,
        QuizAttempt.completed_at >= today_dt
    ).all()
    
    quizzes_completed = len(quiz_attempts)
    quiz_accuracy = 0.0
    if quizzes_completed > 0:
        total_correct = sum(q.correct_answers for q in quiz_attempts)
        total_q = sum(q.correct_answers + q.wrong_answers for q in quiz_attempts)
        if total_q > 0:
            quiz_accuracy = round((total_correct / total_q) * 100, 2)

    # 4. Topics studied (distinct topics from learning activities)
    topics_studied = db.query(func.count(func.distinct(LearningActivity.topic))).filter(
        LearningActivity.user_id == user_id,
        LearningActivity.created_at >= today_dt,
        LearningActivity.topic.isnot(None)
    ).scalar() or 0

    # 5. Calculate Streak
    streak = calculate_streak(db, user_id)

    # Fetch or Create Snapshot
    snapshot = db.query(ProgressSnapshot).filter(
        ProgressSnapshot.user_id == user_id,
        ProgressSnapshot.date == today
    ).first()

    if not snapshot:
        snapshot = ProgressSnapshot(user_id=user_id, date=today)
        db.add(snapshot)
        db.commit()
        db.refresh(snapshot)

    snapshot.study_minutes = study_minutes
    snapshot.questions_asked = questions_asked
    snapshot.quizzes_completed = quizzes_completed
    snapshot.quiz_accuracy = quiz_accuracy
    snapshot.topics_studied = topics_studied
    snapshot.streak = streak
    
    db.commit()
    db.refresh(snapshot)

    # Calculate final score
    calculate_progress_score(db, snapshot)
    
    return snapshot

def calculate_streak(db: Session, user_id: int) -> int:
    # Get all distinct active dates for the user (from any learning activity, quiz, or study session)
    # Simple streak logic: check consecutive days backwards from today
    # We will just do a simple fallback loop
    # For performance, we could get last N days. We'll pull a list of dates.
    
    activities = db.query(func.date(LearningActivity.created_at)).filter(LearningActivity.user_id == user_id).distinct().all()
    quizzes = db.query(func.date(QuizAttempt.completed_at)).filter(QuizAttempt.user_id == user_id).distinct().all()
    sessions = db.query(func.date(StudySession.started_at)).filter(StudySession.user_id == user_id).distinct().all()
    
    active_dates = set()
    for a in activities: active_dates.add(a[0])
    for q in quizzes: active_dates.add(q[0])
    for s in sessions: active_dates.add(s[0])
    
    today = date.today()
    streak = 0
    current_date = today
    
    # Check if today is active
    if today in active_dates:
        streak += 1
        current_date -= timedelta(days=1)
    elif (today - timedelta(days=1)) in active_dates:
        # User hasn't played today but streak isn't broken since yesterday was active
        current_date -= timedelta(days=1)
    else:
        return 0
        
    while current_date in active_dates:
        streak += 1
        current_date -= timedelta(days=1)
        
    return streak

def calculate_progress_score(db: Session, snapshot: ProgressSnapshot) -> float:
    W_CONSISTENCY = 0.3
    W_QUIZ = 0.4
    W_ACTIVITY = 0.2
    W_TOPICS = 0.1

    consistency_score = min(100, (snapshot.streak * 5) + (snapshot.study_minutes / 2))
    quiz_score = min(100, snapshot.quiz_accuracy * (min(1.0, snapshot.quizzes_completed / 5.0)) if snapshot.quizzes_completed > 0 else 0)
    activity_score = min(100, snapshot.questions_asked * 2)
    topics_score = min(100, snapshot.topics_studied * 10)

    total_score = (
        (consistency_score * W_CONSISTENCY) +
        (quiz_score * W_QUIZ) +
        (activity_score * W_ACTIVITY) +
        (topics_score * W_TOPICS)
    )
    
    snapshot.progress_score = round(total_score, 2)
    db.commit()
    return snapshot.progress_score

def get_today_progress(db: Session, user_id: int):
    # Ensure aggregated data is fresh before returning
    snapshot = sync_daily_snapshot(db, user_id)
    return snapshot

def get_weekly_activity(db: Session, user_id: int):
    today = date.today()
    start_date = today - timedelta(days=6)
    snapshots = db.query(ProgressSnapshot).filter(
        ProgressSnapshot.user_id == user_id,
        ProgressSnapshot.date >= start_date,
        ProgressSnapshot.date <= today
    ).all()
    
    activity_map = {s.date: int(s.progress_score) for s in snapshots if s.progress_score is not None}
    
    weekly = []
    for i in range(7):
        d = start_date + timedelta(days=i)
        weekly.append(activity_map.get(d, 0))
    return weekly

def get_subject_progress(db: Session, user_id: int):
    # Aggregates quiz performance and activity per subject
    # We will build a simple fake-like aggregation mapped to real subjects in DB
    # Find all distinct subjects in LearningActivity
    subjects = db.query(LearningActivity.subject).filter(
        LearningActivity.user_id == user_id, 
        LearningActivity.subject.isnot(None)
    ).distinct().all()
    
    res = []
    for (subj,) in subjects:
        acts = db.query(func.count(LearningActivity.id)).filter(LearningActivity.subject == subj).scalar() or 0
        val = min(100, acts * 5) # simple deterministic progress per subject
        res.append({"subject": subj, "progress": val})
        
    # If no subjects, add a generic message
    if not res:
        res = []
        
    return res

def get_recommendations(db: Session, user_id: int):
    # Generate recommendations based strictly on user data
    recs = []
    today = date.today()
    snapshot = db.query(ProgressSnapshot).filter(
        ProgressSnapshot.user_id == user_id,
        ProgressSnapshot.date == today
    ).first()
    
    if snapshot and snapshot.streak > 3:
        recs.append("Great job! Maintain your current learning streak.")
    
    if snapshot and snapshot.quizzes_completed > 0 and snapshot.quiz_accuracy < 60:
        recs.append("Review topics where quiz accuracy dropped below 60%.")
    elif snapshot and snapshot.topics_studied > 0:
        recs.append("Reinforce what you studied today with a practice quiz.")
    elif snapshot and snapshot.questions_asked > 0:
        recs.append("Generate a quiz from the notes or chats you explored.")
    return recs

def get_study_time_trend(db: Session, user_id: int):
    # Returns the past 7 days study duration in minutes
    today = date.today()
    start_date = today - timedelta(days=6)
    
    sessions = db.query(
        func.date(StudySession.started_at).label("d"),
        func.sum(StudySession.duration_seconds).label("secs")
    ).filter(
        StudySession.user_id == user_id,
        StudySession.started_at >= datetime.combine(start_date, datetime.min.time())
    ).group_by(func.date(StudySession.started_at)).all()
    
    session_map = {row.d: int(row.secs // 60) for row in sessions if row.d}
    days_abbr = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    result = []
    for i in range(7):
        target_day = start_date + timedelta(days=i)
        mins = session_map.get(target_day, 0)
        result.append({
            "day": days_abbr[target_day.weekday()],
            "minutes": mins
        })
    return result

def get_recent_quizzes(db: Session, user_id: int, limit: int = 5):
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user_id
    ).order_by(QuizAttempt.completed_at.desc()).limit(limit).all()
    
    res = []
    for a in attempts:
        title = a.quiz.topic or a.quiz.title if a.quiz else "Practice Quiz"
        res.append({
            "id": a.id,
            "title": title,
            "score": a.score,
            "date": a.completed_at.strftime("%b %d, %H:%M") if a.completed_at else ""
        })
    return res

def get_recent_activities(db: Session, user_id: int, limit: int = 5):
    acts = db.query(LearningActivity).filter(
        LearningActivity.user_id == user_id
    ).order_by(LearningActivity.created_at.desc()).limit(limit).all()
    
    res = []
    for act in acts:
        res.append({
            "id": act.id,
            "activity_type": act.activity_type,
            "topic": act.topic,
            "subject": act.subject,
            "created_at": act.created_at.strftime("%b %d, %H:%M") if act.created_at else ""
        })
    return res

def get_recent_documents(db: Session, user_id: int, limit: int = 4):
    from app.models.document import Document
    docs = db.query(Document).filter(
        Document.user_id == user_id
    ).order_by(Document.created_at.desc()).limit(limit).all()
    
    res = []
    for d in docs:
        res.append({
            "id": d.id,
            "filename": d.filename,
            "created_at": d.created_at.strftime("%b %d") if d.created_at else ""
        })
    return res

def get_activity_distribution(db: Session, user_id: int):
    # Counts activity by type
    distribution = {}
    rows = db.query(
        LearningActivity.activity_type,
        func.count(LearningActivity.id)
    ).filter(
        LearningActivity.user_id == user_id
    ).group_by(LearningActivity.activity_type).all()
    
    for act_type, count in rows:
        if act_type:
            distribution[act_type] = int(count)
    return distribution

