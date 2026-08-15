"""
Ollama Service
Communicates with local Ollama models with optimized low-latency streaming & memory retention
"""

import json
import os
import requests

OLLAMA_API = "http://127.0.0.1:11434/api/generate"
OLLAMA_TAGS_API = "http://127.0.0.1:11434/api/tags"

MAX_RESPONSE_WORDS = int(os.getenv("MAX_RESPONSE_WORDS", 0))
OLLAMA_NUM_THREAD = int(os.getenv("OLLAMA_NUM_THREAD", os.cpu_count() or 8))

MODEL_ALIASES = {
    "gemma": "gemma3:latest",
    "gemma:latest": "gemma3:latest",
    "gemma3": "gemma3:latest",
    "gemma3:latest": "gemma3:latest",
    "gemma3:1b": "gemma3:latest",
    "gemma3-1b": "gemma3:latest",
    "gemma3:9b": "gemma3:latest",
    "gemma3-9b": "gemma3:latest",
    "mistral": "mistral:latest",
    "mistral:latest": "mistral:latest",
    "deepseek": "deepseek-coder:latest",
    "deepseek-coder": "deepseek-coder:latest",
    "deepseek-coder:latest": "deepseek-coder:latest",
}


def normalize_model_name(model: str) -> str:
    normalized = (model or "gemma3").strip().lower()
    return MODEL_ALIASES.get(normalized, normalized if ":" in normalized else f"{normalized}:latest")


def stream_response(model: str, prompt: str, temperature: float = 0.2):
    """
    Ultra-low latency streaming response with model keep-alive in RAM.
    """
    target_model = normalize_model_name(model)
    payload = {
        "model": target_model,
        "prompt": prompt,
        "stream": True,
        "keep_alive": "60m",  # Keep model resident in memory for 1 hour to avoid reload delay
        "options": {
            "temperature": max(0.0, float(temperature)),
            "num_ctx": 2048,
            "num_thread": OLLAMA_NUM_THREAD,
            "top_k": 40,
            "top_p": 0.9,
        },
    }

    try:
        response = requests.post(
            OLLAMA_API,
            json=payload,
            stream=True,
            timeout=300,
        )

        response.raise_for_status()

        word_budget = MAX_RESPONSE_WORDS if MAX_RESPONSE_WORDS > 0 else None

        for line in response.iter_lines():
            if not line:
                continue

            data = json.loads(line)

            if data.get("error"):
                raise RuntimeError(data["error"])

            if "response" not in data:
                continue

            chunk = data["response"]

            if word_budget is None:
                yield chunk
                continue

            words = chunk.split()
            if word_budget <= 0:
                return

            if len(words) <= word_budget:
                word_budget -= len(words)
                yield chunk
            else:
                yield " ".join(words[:word_budget])
                return

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Ollama connection failed: {e}")


def generate_response(model: str, prompt: str, temperature: float = 0.2):
    """
    Non-streaming fallback generation with model memory retention.
    """
    target_model = normalize_model_name(model)
    payload = {
        "model": target_model,
        "prompt": prompt,
        "stream": False,
        "keep_alive": "60m",
        "options": {
            "temperature": max(0.0, float(temperature)),
            "num_ctx": 2048,
            "num_thread": OLLAMA_NUM_THREAD,
        },
    }

    try:
        response = requests.post(
            OLLAMA_API,
            json=payload,
            timeout=300,
        )

        response.raise_for_status()
        data = response.json()
        return data.get("response", "")

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Ollama connection failed: {e}")


def _friendly_label(name: str):
    lowered = name.lower()
    if lowered.startswith("gemma3"):
        return "Gemma 3 (Fast Local)"
    if "mistral" in lowered:
        return "Mistral (General)"
    if "deepseek" in lowered:
        return "DeepSeek Coder"
    if lowered.startswith("gemma"):
        return "Gemma"
    return name.replace(":latest", "").title()


def list_available_models():
    try:
        resp = requests.get(OLLAMA_TAGS_API, timeout=5)
        resp.raise_for_status()
        payload = resp.json()
        models = payload.get("models", [])
    except Exception:
        return []

    results = []
    for item in models:
        raw = item.get("name")
        if not raw:
            continue
        results.append(
            {
                "id": raw,
                "label": _friendly_label(raw),
                "size": item.get("size"),
            }
        )

    return results