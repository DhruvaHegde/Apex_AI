import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["ok", "error"]
    assert data["application"] == "Apex AI"

from unittest.mock import patch, AsyncMock

def test_translate():
    with patch("app.api.translate.OllamaService.check_health", new_callable=AsyncMock) as mock_health, \
         patch("app.api.translate.OllamaService.generate_chat", new_callable=AsyncMock) as mock_chat:
        mock_health.return_value = {"engine_status": "online", "model_status": "available"}
        mock_chat.return_value = "ನಮಸ್ಕಾರ" # "Hello" in Kannada
        
        response = client.post("/api/translate", json={
            "text": "Hello",
            "source_lang": "English",
            "target_lang": "Kannada"
        })
        assert response.status_code == 200
        assert response.json()["status"] == "success"
        assert response.json()["translated_text"] == "ನಮಸ್ಕಾರ"
