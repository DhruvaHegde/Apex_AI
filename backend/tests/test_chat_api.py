from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from unittest.mock import patch, AsyncMock
from app.main import app
from app.core.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message

client = TestClient(app)

def test_chat_offline_ollama(db_session: Session, test_user, auth_headers):
    app.dependency_overrides[get_db] = lambda: db_session
    
    conv = Conversation(user_id=test_user.id, title="Test")
    db_session.add(conv)
    db_session.commit()
    db_session.refresh(conv)

    with patch("app.services.ollama_service.OllamaService.check_health", new_callable=AsyncMock) as mock_health:
        mock_health.return_value = {"engine_status": "offline", "model_status": "unavailable"}
        
        response = client.post("/api/chat", json={
            "conversation_id": conv.id,
            "message": "Hello",
            "mode": "general"
        }, headers=auth_headers)
        
        assert response.status_code == 503
        assert "Ollama is not running" in response.json()["detail"]

def test_chat_missing_model(db_session: Session, test_user, auth_headers):
    app.dependency_overrides[get_db] = lambda: db_session
    
    conv = Conversation(user_id=test_user.id, title="Test")
    db_session.add(conv)
    db_session.commit()
    db_session.refresh(conv)

    with patch("app.services.ollama_service.OllamaService.check_health", new_callable=AsyncMock) as mock_health:
        mock_health.return_value = {"engine_status": "online", "model_status": "unavailable"}
        
        response = client.post("/api/chat", json={
            "conversation_id": conv.id,
            "message": "Hello",
            "mode": "general"
        }, headers=auth_headers)
        
        assert response.status_code == 503
        assert "configured local model is not installed" in response.json()["detail"]

def test_chat_success(db_session: Session, test_user, auth_headers):
    app.dependency_overrides[get_db] = lambda: db_session
    
    conv = Conversation(user_id=test_user.id, title="Test")
    db_session.add(conv)
    db_session.commit()
    db_session.refresh(conv)

    with patch("app.services.ollama_service.OllamaService.check_health", new_callable=AsyncMock) as mock_health, \
         patch("app.services.ollama_service.OllamaService.generate_chat", new_callable=AsyncMock) as mock_generate:
        
        mock_health.return_value = {"engine_status": "online", "model_status": "available"}
        mock_generate.return_value = "This is a local AI response."
        
        response = client.post("/api/chat", json={
            "conversation_id": conv.id,
            "message": "What is AI?",
            "mode": "general"
        }, headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["response"] == "This is a local AI response."
        
        db_session.expire_all()
        messages = db_session.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.id.asc()).all()
        assert len(messages) == 2
        assert messages[0].content == "What is AI?"
        assert messages[1].content == "This is a local AI response."
