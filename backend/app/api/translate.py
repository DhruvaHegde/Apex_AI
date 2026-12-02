from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.ollama_service import OllamaService

router = APIRouter()

class TranslateRequest(BaseModel):
    text: str
    source_lang: str = "English"
    target_lang: str = "Kannada"

@router.post("/translate")
async def translate_text(request: TranslateRequest):
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text to translate cannot be empty.")

    if len(request.text) > 5000:
        raise HTTPException(status_code=400, detail="Text exceeds 5,000 character limit.")

    health = await OllamaService.check_health()
    if health["engine_status"] != "online":
        raise HTTPException(status_code=503, detail="Ollama is not running. Start Ollama to use translation.")
    if health["model_status"] != "available":
        raise HTTPException(status_code=503, detail="The configured local model is not installed.")

    system_prompt = f"""You are an expert bilingual translator specialized in English and Kannada.
Your task is to accurately translate text between English and Kannada.

Guidelines:
1. Translate the exact meaning faithfully, maintaining the correct tone, tense, punctuation, and grammar.
2. When translating English into Kannada:
   - Output must be purely in Kannada script (ಕನ್ನಡ ಲಿಪಿ). Never use Latin transliteration for Kannada words.
   - Use natural, grammatically correct, and culturally idiomatic Kannada.
   - For example:
     - "How are you?" -> "ನೀವು ಹೇಗಿದ್ದೀರಿ?"
     - "Thank you for your help." -> "ನಿಮ್ಮ ಸಹಾಯಕ್ಕೆ ಧನ್ಯವಾದಗಳು."
3. When translating Kannada into English:
   - Output must be natural, grammatical, and idiomatic English.
   - For example:
     - "ನೀವು ಹೇಗಿದ್ದೀರಿ?" -> "How are you?"
     - "ನನಗೆ ಕನ್ನಡ ಕಲಿಯಬೇಕು." -> "I want to learn Kannada."
4. Strict Output Format:
   - Output ONLY the translated text in the target language.
   - Do NOT add quotes, transliterations, pronunciations, introductions, notes, or explanations.
   - Do NOT answer questions, converse, or interpret the input."""

    user_prompt = f"Source language: {request.source_lang}\nTarget language: {request.target_lang}\n\nText to translate:\n{request.text.strip()}"

    try:
        translated = await OllamaService.generate_chat([{"role": "user", "content": user_prompt}], system_prompt=system_prompt)
        cleaned = translated.strip()
        # Clean any wrapping quotation marks if model adds them
        if (cleaned.startswith('"') and cleaned.endswith('"')) or (cleaned.startswith("'") and cleaned.endswith("'")):
            cleaned = cleaned[1:-1].strip()

        return {
            "status": "success",
            "original": request.text,
            "translated_text": cleaned,
            "source": request.source_lang,
            "target": request.target_lang
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

