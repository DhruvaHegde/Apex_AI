from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.core.database import get_db
from app.models.conversation import Conversation, ModeEnum
from app.models.message import Message
from typing import List, Optional
from pydantic import BaseModel
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter()

class ConversationCreate(BaseModel):
    title: str = "New Conversation"
    mode: str = "general"

@router.post("/conversations")
def create_conversation(request: ConversationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conv = Conversation(
        user_id=current_user.id,
        title=request.title,
        mode=request.mode
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    convs = db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(desc(Conversation.updated_at)).all()
    return {"status": "ok", "conversations": [{"id": c.id, "title": c.title, "mode": c.mode, "updated_at": c.updated_at} for c in convs]}

@router.get("/conversations/{conversation_id}/messages")
def get_messages(conversation_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    messages = db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.id.asc()).all()
    return [{"id": m.id, "sender": m.role.value, "text": m.content, "created_at": m.created_at} for m in messages]
