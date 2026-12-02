from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message, RoleEnum
from app.services.ollama_service import OllamaService
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter()

class ChatRequest(BaseModel):
    conversation_id: int
    message: str
    mode: str = "general"

SYSTEM_PROMPT = """You are Apex AI, an offline educational assistant for students.
You support both English and Kannada.
- Explain concepts clearly and concisely.
- Use clean Markdown formatting with clear headings, paragraphs, bullet points, and numbered lists where appropriate.
- Only use code blocks (with language identifier like ```python or ```javascript) when presenting actual source code. Never wrap normal text, explanations, or prompts in code fences.
- If asked in Kannada, answer in Kannada. Otherwise, answer in English.
- Do NOT pretend to have internet access or external cloud services.
"""

@router.post("/chat")
async def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # 1. Fetch conversation
    conversation = db.query(Conversation).filter(Conversation.id == request.conversation_id, Conversation.user_id == current_user.id).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # 2. Save user message
    user_msg = Message(
        conversation_id=request.conversation_id,
        role=RoleEnum.user,
        content=request.message
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)
    
    # 3. Retrieve recent history for context (last 10 messages)
    history = db.query(Message).filter(Message.conversation_id == request.conversation_id).order_by(Message.id.desc()).limit(10).all()
    history.reverse()
    
    chat_context = [{"role": msg.role.value, "content": msg.content} for msg in history]
    
    RAG_SYSTEM_PROMPT = """You are Apex AI, an offline educational assistant.
Use the supplied document context when answering.
Do not invent facts that are absent from the retrieved context.
If the answer cannot be found in the provided documents, clearly say that the information was not found in the uploaded material.
Do not claim internet access. Keep answers understandable to students.
Answer in English or Kannada according to the user's request.

DOCUMENT CONTEXT:
{context}
"""

    active_prompt = SYSTEM_PROMPT
    sources = []

    if request.mode == "document":
        try:
            from app.services.rag_service import RAGService
            retrieved = RAGService.retrieve_context(request.message, db, top_k=5)
            if retrieved:
                context_texts = []
                for idx, r in enumerate(retrieved):
                    src = f"{r['filename']} — Page {r['page']}" if r.get('page') else r['filename']
                    context_texts.append(f"[{idx+1}] Source: {src}\n{r['text']}")
                    sources.append(src)
                
                context_str = "\n\n".join(context_texts)
                active_prompt = RAG_SYSTEM_PROMPT.replace("{context}", context_str)
        except Exception as e:
            print(f"RAG Retrieval error: {e}")

    # 4. Check Ollama status before sending
    health = await OllamaService.check_health()
    if health["engine_status"] != "online":
        raise HTTPException(status_code=503, detail="Ollama is not running. Start Ollama to use Apex AI.")
    if health["model_status"] != "available":
        raise HTTPException(status_code=503, detail="The configured local model is not installed.")

    # 5. Send to Ollama
    try:
        response_text = await OllamaService.generate_chat(chat_context, system_prompt=active_prompt)
        
        # Append sources to response text if any
        if sources:
            unique_sources = list(set(sources))
            sources_str = "\n\n**Sources:**\n" + "\n".join([f"- {s}" for s in unique_sources])
            response_text += sources_str
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    # 6. Save AI response
    ai_msg = Message(
        conversation_id=request.conversation_id,
        role=RoleEnum.assistant,
        content=response_text
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    
    return {
        "status": "success",
        "conversation_id": request.conversation_id,
        "response": response_text
    }

from fastapi.responses import StreamingResponse

@router.post("/chat/stream")
async def chat_stream_endpoint(request: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conversation = db.query(Conversation).filter(Conversation.id == request.conversation_id, Conversation.user_id == current_user.id).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    user_msg = Message(
        conversation_id=request.conversation_id,
        role=RoleEnum.user,
        content=request.message
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    history = db.query(Message).filter(Message.conversation_id == request.conversation_id).order_by(Message.id.desc()).limit(10).all()
    history.reverse()
    chat_context = [{"role": msg.role.value, "content": msg.content} for msg in history]

    active_prompt = SYSTEM_PROMPT
    sources = []

    if request.mode == "document":
        try:
            from app.services.rag_service import RAGService
            retrieved = RAGService.retrieve_context(request.message, db, top_k=3)
            if retrieved:
                context_texts = []
                for idx, r in enumerate(retrieved):
                    src = f"{r['filename']} — Page {r['page']}" if r.get('page') else r['filename']
                    context_texts.append(f"[{idx+1}] Source: {src}\n{r['text']}")
                    sources.append(src)
                context_str = "\n\n".join(context_texts)
                RAG_SYSTEM_PROMPT = """You are Apex AI, an offline educational assistant.
Use the supplied document context when answering.
Do not invent facts that are absent from the retrieved context.
If the answer cannot be found in the provided documents, clearly say that the information was not found in the uploaded material.
DOCUMENT CONTEXT:
{context}"""
                active_prompt = RAG_SYSTEM_PROMPT.replace("{context}", context_str)
        except Exception as e:
            print(f"RAG Retrieval error: {e}")

    health = await OllamaService.check_health()
    if health["engine_status"] != "online":
        raise HTTPException(status_code=503, detail="Ollama is not running. Start Ollama to use Apex AI.")
    if health["model_status"] != "available":
        raise HTTPException(status_code=503, detail="The configured local model is not installed.")

    import json
    from app.core.database import SessionLocal

    async def token_generator():
        collected_chunks = []
        try:
            async for token in OllamaService.stream_chat(chat_context, system_prompt=active_prompt):
                collected_chunks.append(token)
                yield f"data: {json.dumps({'token': token})}\n\n"

            final_text = "".join(collected_chunks)
            if sources:
                unique_sources = list(set(sources))
                sources_str = "\n\n**Sources:**\n" + "\n".join([f"- {s}" for s in unique_sources])
                final_text += sources_str
                yield f"data: {json.dumps({'token': sources_str})}\n\n"

            # Save full assistant message in fresh DB session
            save_db = SessionLocal()
            try:
                ai_msg = Message(
                    conversation_id=request.conversation_id,
                    role=RoleEnum.assistant,
                    content=final_text
                )
                save_db.add(ai_msg)
                save_db.commit()
            finally:
                save_db.close()

            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(token_generator(), media_type="text/event-stream")

