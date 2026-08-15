import json
import re
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from backend.database.crud import ConversationCRUD, MessageCRUD
from backend.database.database import get_db, SessionLocal
from backend.services.ollama_service import list_available_models, stream_response, generate_response
from backend.utils.logger import get_logger
from backend.utils.schemas import ChatRequest

logger = get_logger(__name__)

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


def derive_title(message: str) -> str:
    cleaned = " ".join(message.split()).strip()
    if not cleaned:
        return "New Chat"
    return cleaned[:50]


@router.post("/stream")
def chat_stream(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Stream AI response from Ollama with real-time SSE token delivery
    """
    conversation = ConversationCRUD.get_by_id(db, request.conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Persist user message
    MessageCRUD.create(
        db=db,
        conversation_id=request.conversation_id,
        role="user",
        content=request.message
    )

    # Update conversation title if needed
    if not conversation.title or conversation.title == "New Chat":
        ConversationCRUD.update_title(
            db=db,
            conversation_id=conversation.id,
            title=derive_title(request.message)
        )

    # Stream response directly from Ollama
    try:
        generator = stream_response(
            model=request.model,
            prompt=request.message,
            temperature=0.2
        )
    except Exception as e:
        logger.error(f"Error connecting to Ollama: {e}")
        raise HTTPException(
            status_code=503,
            detail=f"Could not connect to Ollama. Ensure 'ollama serve' is running locally. (Detail: {e})"
        )

    def event_stream():
        full_response = ""
        try:
            for chunk in generator:
                if not chunk:
                    continue
                full_response += chunk
                # Server-Sent Event chunk
                yield f"data: {json.dumps({'chunk': chunk, 'conversation_id': request.conversation_id})}\n\n"

            yield "data: [DONE]\n\n"

        except Exception as e:
            logger.error(f"Error in event stream: {e}")
            err_msg = f"\n\n**Error:** Stream interrupted. ({e})"
            yield f"data: {json.dumps({'chunk': err_msg})}\n\n"
            yield "data: [DONE]\n\n"

        finally:
            if full_response.strip():
                save_db = SessionLocal()
                try:
                    MessageCRUD.create(
                        db=save_db,
                        conversation_id=request.conversation_id,
                        role="assistant",
                        content=full_response,
                        model_used=request.model
                    )
                except Exception as save_err:
                    logger.error(f"Failed to save assistant message: {save_err}")
                finally:
                    save_db.close()

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
