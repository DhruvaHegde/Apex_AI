import httpx
import os
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:latest")
OLLAMA_KEEP_ALIVE = os.getenv("OLLAMA_KEEP_ALIVE", "30m")
OLLAMA_NUM_CTX = int(os.getenv("OLLAMA_NUM_CTX", "2048"))

_client: Optional[httpx.AsyncClient] = None

def get_ollama_client() -> httpx.AsyncClient:
    global _client
    if _client is None or _client.is_closed:
        _client = httpx.AsyncClient(
            base_url=OLLAMA_BASE_URL,
            timeout=httpx.Timeout(120.0, connect=5.0),
            limits=httpx.Limits(max_keepalive_connections=10, max_connections=20)
        )
    return _client

class OllamaService:
    @staticmethod
    async def warm_up():
        """Pre-load model into memory if not already loaded to eliminate initial cold start."""
        try:
            client = get_ollama_client()
            await client.post(
                "/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "keep_alive": OLLAMA_KEEP_ALIVE
                },
                timeout=10.0
            )
        except Exception:
            pass

    @staticmethod
    async def check_health() -> Dict[str, str]:
        """Check if Ollama is running and the model is available."""
        status = {"engine_status": "offline", "model_status": "unavailable"}
        try:
            client = get_ollama_client()
            resp = await client.get("/api/tags", timeout=2.0)
            if resp.status_code == 200:
                status["engine_status"] = "online"
                models = [m["name"] for m in resp.json().get("models", [])]
                if OLLAMA_MODEL in models:
                    status["model_status"] = "available"
        except Exception:
            pass
        return status

    @staticmethod
    async def generate_chat(messages: List[Dict[str, str]], system_prompt: Optional[str] = None) -> str:
        """Send a chat request to Ollama with keep_alive and optimized context."""
        chat_messages = []
        if system_prompt:
            chat_messages.append({"role": "system", "content": system_prompt})
        chat_messages.extend(messages)

        payload = {
            "model": OLLAMA_MODEL,
            "messages": chat_messages,
            "stream": False,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "options": {
                "num_ctx": OLLAMA_NUM_CTX,
                "temperature": 0.7
            }
        }

        try:
            client = get_ollama_client()
            resp = await client.post("/api/chat", json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("message", {}).get("content", "")
            else:
                raise Exception(f"Ollama returned {resp.status_code}")
        except httpx.ConnectError:
            raise Exception("Ollama connection refused. Make sure Ollama is running.")
        except httpx.ReadTimeout:
            raise Exception("Ollama request timed out.")
        except Exception as e:
            raise Exception(f"Ollama error: {str(e)}")

    @staticmethod
    async def stream_chat(messages: List[Dict[str, str]], system_prompt: Optional[str] = None):
        """Yield text tokens progressively from Ollama streaming endpoint."""
        import json
        chat_messages = []
        if system_prompt:
            chat_messages.append({"role": "system", "content": system_prompt})
        chat_messages.extend(messages)

        payload = {
            "model": OLLAMA_MODEL,
            "messages": chat_messages,
            "stream": True,
            "keep_alive": OLLAMA_KEEP_ALIVE,
            "options": {
                "num_ctx": OLLAMA_NUM_CTX,
                "temperature": 0.7
            }
        }

        client = get_ollama_client()
        try:
            async with client.stream("POST", "/api/chat", json=payload) as response:
                if response.status_code != 200:
                    raise Exception(f"Ollama returned {response.status_code}")
                async for line in response.aiter_lines():
                    if not line:
                        continue
                    try:
                        chunk = json.loads(line)
                        content = chunk.get("message", {}).get("content", "")
                        if content:
                            yield content
                    except json.JSONDecodeError:
                        continue
        except Exception as e:
            yield f"\n[Error: {str(e)}]"

