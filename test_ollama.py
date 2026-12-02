
import requests

url = "http://localhost:11434/api/generate"

data = {
    "model": "gemma3:1b",
    "prompt": "Explain Artificial Intelligence in simple words.",
    "stream": False
}

response = requests.post(url, json=data)

result = response.json()

print("\nAI Response:")
print(result["response"])
