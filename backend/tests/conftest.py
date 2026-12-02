import pytest
from app.core.database import SessionLocal, engine
from app.core.database import Base

from datetime import timedelta
import uuid
from app.models.user import User
from app.api.auth import create_access_token, get_password_hash

@pytest.fixture(scope="session")
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    # No teardown to keep data in local dev DB for now, or just leave it

@pytest.fixture
def db_session(setup_db):
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

@pytest.fixture
def test_user(db_session: SessionLocal):
    # Ensure a valid test user exists
    user = db_session.query(User).filter(User.email == "test_auth_user@example.com").first()
    if not user:
        user = User(
            name="Test Auth User",
            email="test_auth_user@example.com",
            password_hash=get_password_hash("password123")
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
    return user

@pytest.fixture
def auth_headers(test_user):
    token = create_access_token(data={"sub": str(test_user.id)}, expires_delta=timedelta(hours=1))
    return {"Authorization": f"Bearer {token}"}
