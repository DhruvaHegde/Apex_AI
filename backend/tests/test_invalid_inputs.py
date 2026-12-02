from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_invalid_chat_request(auth_headers):
    response = client.post("/api/chat", json={
        # Missing conversation_id, message
        "mode": "general"
    }, headers=auth_headers)
    assert response.status_code == 422

def test_invalid_upload_format(auth_headers):
    response = client.post(
        "/api/documents", 
        files={"file": ("test.xyz", b"fake content", "application/xyz")},
        headers=auth_headers
    )
    assert response.status_code == 400
    assert "Unsupported file format" in response.json()["detail"]
