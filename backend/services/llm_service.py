"""
LLM service wrapper
"""

from backend.services.ollama_service import OllamaService


class LLMService:

    def __init__(self):

        self.ollama = OllamaService()

    async def generate_response(self, prompt: str, model: str = "mistral"):

        response = self.ollama.generate(prompt, model)

        return {
            "response": response,
            "tokens": None
        }