import json
import re
"""
Chat Router
Handles chat requests and streams responses from Ollama
"""


from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from backend.database.crud import ConversationCRUD, MessageCRUD
from backend.database.database import get_db, SessionLocal
from backend.services.ollama_service import generate_response, list_available_models, stream_response
from backend.utils.logger import get_logger
from backend.utils.schemas import ChatRequest

logger = get_logger(__name__)

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


def _canned_code_for_request(message: str) -> str | None:
    """
    Deterministic templates for ultra-simple asks where the LLM sometimes drifts.
    Keeps the app from returning junk like placeholders.
    """
    text = (message or "").lower()
    mentions_two_numbers = (
        "two number" in text
        or "two numbers" in text
        or "2 numbers" in text
    )
    if ("add" in text or "sum" in text) and mentions_two_numbers:
        return (
            "```python\n"
            "# Program to add two numbers\n"
            "\n"
            "# Taking input from user\n"
            "num1 = float(input(\"Enter first number: \"))\n"
            "num2 = float(input(\"Enter second number: \"))\n"
            "\n"
            "# Performing addition\n"
            "sum_result = num1 + num2\n"
            "\n"
            "# Displaying result\n"
            "print(\"Sum:\", sum_result)\n"
            "```\n"
        )
    return None


def derive_title(message: str) -> str:

    cleaned = " ".join(message.split()).strip()
    if not cleaned:
        return "New Chat"

    return cleaned[:60]


@router.post("/stream")
def chat_stream(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Stream AI response from Ollama
    """

    canned = _canned_code_for_request(request.message)

    conversation = ConversationCRUD.get_by_id(db, request.conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    MessageCRUD.create(
        db=db,
        conversation_id=request.conversation_id,
        role="user",
        content=request.message
    )

    if not conversation.title or conversation.title == "New Chat":
        ConversationCRUD.update_title(
            db=db,
            conversation_id=conversation.id,
            title=derive_title(request.message)
        )

    lower_msg = request.message.lower()
    mentions_python = "python" in lower_msg
    wants_c = " c " in f" {lower_msg} " or " c program" in lower_msg or "using c" in lower_msg
    wants_code = (
        "code" in lower_msg
        or "source code" in lower_msg
        or "program" in lower_msg
        or "example" in lower_msg
        or "write" in lower_msg
        or "implement" in lower_msg
    )

    target_lang = "c" if wants_c else "python"

    if wants_code:
        guidance = (
            "\n\nSTRICT OUTPUT FORMAT:\n"
            f"Return EXACTLY one fenced code block labeled `{target_lang}` and NOTHING else.\n"
            f"```{target_lang}\n"
            "<code here>\n"
            "```\n"
        )
    else:
        guidance = (
            "\n\nReply style guide:\n"
            "- Give a clear and helpful answer.\n"
            "- Keep the response concise.\n"
        )

    # -----------------------------
    # Non-streaming for code output
    # -----------------------------
    if wants_code:
        try:
            raw = canned or generate_response(
                model=request.model,
                prompt=request.message + guidance,
                temperature=0.0
            )
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            raise HTTPException(
                status_code=503,
                detail=f"Could not connect to Ollama. Please make sure Ollama is running locally. (Detail: {e})"
            )

        MessageCRUD.create(
            db=db,
            conversation_id=request.conversation_id,
            role="assistant",
            content=raw,
            model_used=request.model
        )

        return {
            "response": raw,
            "conversation_id": conversation.id
        }

    # -----------------------------
    # Streaming normal chat
    # -----------------------------
    generator = stream_response(
        model=request.model,
        prompt=request.message + guidance,
        temperature=0.05
    )

    def event_stream():
        import json
        from backend.database.database import SessionLocal

        full_response = ""

        try:
            for chunk in generator:
                full_response += chunk

                # SSE format
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"

            yield "data: [DONE]\n\n"

        except Exception as e:
            logger.error(f"Error in event stream: {e}")
            err_msg = f"\n\n**Error:** Could not connect to the offline agent (Ollama). Please ensure Ollama is running locally. (Detail: {e})"
            yield f"data: {json.dumps({'chunk': err_msg})}\n\n"
            yield "data: [DONE]\n\n"

        finally:
            if full_response.strip() and not full_response.startswith("Error:"):
                save_db = SessionLocal()
                try:
                    MessageCRUD.create(
                        db=save_db,
                        conversation_id=request.conversation_id,
                        role="assistant",
                        content=full_response,
                        model_used=request.model
                    )
                finally:
                    save_db.close()

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/models")
def list_models():
    """
    Return installed Ollama models for the UI dropdown.
    """
    models = list_available_models()
    if not models:
        raise HTTPException(status_code=503, detail="No models available from Ollama")

    default_model = models[0]["id"]

    return {
        "success": True,
        "data": {
            "models": models,
            "default": default_model
        }
    }
