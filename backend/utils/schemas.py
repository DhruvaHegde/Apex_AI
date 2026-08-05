"""
Pydantic schemas for API requests and responses
"""

from pydantic import BaseModel
from typing import Optional


# ============================================================
# AUTH
# ============================================================

class SignupRequest(BaseModel):

    username: str
    email: str
    password: str


class LoginRequest(BaseModel):

    identifier: Optional[str] = None
    email: Optional[str] = None
    username: Optional[str] = None
    password: str


# ============================================================
# CHAT
# ============================================================

class ChatRequest(BaseModel):

    conversation_id: int
    message: str
    model: Optional[str] = "mistral"


# ============================================================
# CONVERSATION
# ============================================================

class ConversationCreate(BaseModel):

    user_id: int


# ============================================================
# DOCUMENT
# ============================================================

class DocumentUpload(BaseModel):

    user_id: int
