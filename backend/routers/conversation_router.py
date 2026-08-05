"""
Conversation Router for VIDYASETU-AI
Handles conversation creation and retrieval
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database.database import get_db
from backend.database.crud import ConversationCRUD
from backend.utils.offline_user import ensure_offline_user

router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)


def serialize_message(message):

    return {
        "id": message.id,
        "role": message.role,
        "content": message.content,
        "timestamp": message.timestamp.isoformat() if message.timestamp else None,
        "model_used": message.model_used
    }


def serialize_conversation(conversation):

    ordered_messages = sorted(
        list(conversation.messages or []),
        key=lambda item: (item.timestamp is None, item.timestamp)
    )

    return {
        "id": conversation.id,
        "title": conversation.title or "New Chat",
        "created_at": conversation.created_at.isoformat() if conversation.created_at else None,
        "updated_at": conversation.updated_at.isoformat() if conversation.updated_at else None,
        "messages": [serialize_message(message) for message in ordered_messages]
    }


@router.post("/create")
def create_conversation(user_id: int | None = None, title: str = "New Chat", db: Session = Depends(get_db)):
    """
    Create a new conversation
    """

    try:
        if not user_id:
            offline_user = ensure_offline_user(db)
            user_id = offline_user.id

        conversation = ConversationCRUD.create(
            db=db,
            user_id=user_id,
            title=title or "New Chat"
        )

        return {
            "success": True,
            "data": serialize_conversation(conversation)
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


def get_conversations_by_user(user_id: int, db: Session):
    """
    Get all conversations for a user
    """

    try:

        conversations = ConversationCRUD.get_all_by_user(
            db=db,
            user_id=user_id
        )

        return {
            "success": True,
            "data": [serialize_conversation(conversation) for conversation in conversations]
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get("")
def get_conversations(user_id: int, db: Session = Depends(get_db)):

    return get_conversations_by_user(user_id, db)


@router.get("/{user_id}")
def get_conversations_with_path(user_id: int, db: Session = Depends(get_db)):

    return get_conversations_by_user(user_id, db)
