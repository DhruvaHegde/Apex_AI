import pytest
from httpx import Response
from unittest.mock import patch, AsyncMock, MagicMock
from app.services.ollama_service import OllamaService

@pytest.mark.asyncio
async def test_ollama_service_health_online():
    mock_resp = MagicMock(spec=Response)
    mock_resp.status_code = 200
    mock_resp.json.return_value = {"models": [{"name": "llama3.2:latest"}]}
    
    with patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get:
        mock_get.return_value = mock_resp
        status = await OllamaService.check_health()
        assert status["engine_status"] == "online"
        assert status["model_status"] == "available"

@pytest.mark.asyncio
async def test_ollama_service_health_missing_model():
    mock_resp = MagicMock(spec=Response)
    mock_resp.status_code = 200
    mock_resp.json.return_value = {"models": [{"name": "other_model:latest"}]}
    
    with patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get:
        mock_get.return_value = mock_resp
        status = await OllamaService.check_health()
        assert status["engine_status"] == "online"
        assert status["model_status"] == "unavailable"

@pytest.mark.asyncio
async def test_ollama_service_health_offline():
    with patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get:
        mock_get.side_effect = Exception("Connection refused")
        status = await OllamaService.check_health()
        assert status["engine_status"] == "offline"
        assert status["model_status"] == "unavailable"

@pytest.mark.asyncio
async def test_ollama_generate_chat():
    mock_resp = MagicMock(spec=Response)
    mock_resp.status_code = 200
    mock_resp.json.return_value = {"message": {"content": "Hello world"}}
    
    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        mock_post.return_value = mock_resp
        response = await OllamaService.generate_chat([{"role": "user", "content": "Hi"}])
        assert response == "Hello world"
