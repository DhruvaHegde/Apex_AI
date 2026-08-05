"""
CRUD operations for VIDYASETU-AI PRO
Database helper functions for all models
"""

from datetime import datetime
from sqlalchemy.orm import Session

from backend.database.models import (
    User,
    Conversation,
    Message,
    Document,
    Embedding,
    OTPCode,
    Session as UserSession
)

# ============================================================
# USER CRUD OPERATIONS
# ============================================================

class UserCRUD:
    """CRUD operations for User model"""

    @staticmethod
    def create(db: Session, username: str, email: str, password_hash: str):
        """Create a new user"""

        user = User(
            username=username,
            email=email,
            password_hash=password_hash,
            is_verified=True
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        return user

    @staticmethod
    def get_by_email(db: Session, email: str):
        """Get user by email"""

        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_by_username(db: Session, username: str):
        """Get user by username"""

        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def get_by_id(db: Session, user_id: int):
        """Get user by ID"""

        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def update(db: Session, user_id: int, **kwargs):
        """Update user"""

        user = UserCRUD.get_by_id(db, user_id)

        if not user:
            return None

        for key, value in kwargs.items():
            setattr(user, key, value)

        user.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(user)

        return user


# ============================================================
# CONVERSATION CRUD
# ============================================================

class ConversationCRUD:
    """Conversation database operations"""

    @staticmethod
    def create(db: Session, user_id: int, title: str = None):

        conversation = Conversation(
            user_id=user_id,
            title=title
        )

        db.add(conversation)
        db.commit()
        db.refresh(conversation)

        return conversation

    @staticmethod
    def get_by_id(db: Session, conversation_id: int):

        return db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

    @staticmethod
    def get_all_by_user(db: Session, user_id: int):

        return (
            db.query(Conversation)
            .filter(Conversation.user_id == user_id)
            .order_by(Conversation.updated_at.desc())
            .all()
        )

    @staticmethod
    def update_title(db: Session, conversation_id: int, title: str):

        conversation = ConversationCRUD.get_by_id(db, conversation_id)

        if conversation:

            conversation.title = title
            conversation.updated_at = datetime.utcnow()

            db.commit()
            db.refresh(conversation)

        return conversation

    @staticmethod
    def delete(db: Session, conversation_id: int):

        conversation = ConversationCRUD.get_by_id(db, conversation_id)

        if conversation:
            db.delete(conversation)
            db.commit()
            return True

        return False


# ============================================================
# MESSAGE CRUD
# ============================================================

class MessageCRUD:
    """Message database operations"""

    @staticmethod
    def create(
        db: Session,
        conversation_id: int,
        role: str,
        content: str,
        model_used: str = None,
        tokens_used: int = None
    ):

        conversation = ConversationCRUD.get_by_id(db, conversation_id)

        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            model_used=model_used,
            tokens_used=tokens_used
        )

        db.add(message)

        if conversation:
            conversation.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(message)

        return message

    @staticmethod
    def get_by_id(db: Session, message_id: int):

        return db.query(Message).filter(
            Message.id == message_id
        ).first()

    @staticmethod
    def get_all_by_conversation(db: Session, conversation_id: int, limit: int = 100):

        return (
            db.query(Message)
            .filter(Message.conversation_id == conversation_id)
            .order_by(Message.timestamp.asc())
            .limit(limit)
            .all()
        )

    @staticmethod
    def delete(db: Session, message_id: int):

        message = MessageCRUD.get_by_id(db, message_id)

        if message:
            db.delete(message)
            db.commit()
            return True

        return False


# ============================================================
# DOCUMENT CRUD
# ============================================================

class DocumentCRUD:
    """Document database operations"""

    @staticmethod
    def create(db: Session, user_id: int, filename: str, file_path: str, file_size: int):

        document = Document(
            user_id=user_id,
            filename=filename,
            file_path=file_path,
            file_size=file_size
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return document

    @staticmethod
    def get_by_id(db: Session, document_id: int):

        return db.query(Document).filter(
            Document.id == document_id
        ).first()

    @staticmethod
    def get_all_by_user(db: Session, user_id: int):

        return (
            db.query(Document)
            .filter(Document.user_id == user_id)
            .order_by(Document.upload_date.desc())
            .all()
        )

    @staticmethod
    def update_index_status(db: Session, document_id: int, chunk_count: int = 0):

        document = DocumentCRUD.get_by_id(db, document_id)

        if document:

            document.is_indexed = True
            document.chunk_count = chunk_count
            document.indexed_date = datetime.utcnow()

            db.commit()
            db.refresh(document)

        return document

    @staticmethod
    def delete(db: Session, document_id: int):

        document = DocumentCRUD.get_by_id(db, document_id)

        if document:
            db.delete(document)
            db.commit()
            return True

        return False


# ============================================================
# EMBEDDING CRUD
# ============================================================

class EmbeddingCRUD:
    """Embedding database operations"""

    @staticmethod
    def create(
        db: Session,
        document_id: int,
        chunk_index: int,
        chunk_text: str,
        embedding: bytes
    ):

        emb = Embedding(
            document_id=document_id,
            chunk_index=chunk_index,
            chunk_text=chunk_text,
            embedding=embedding
        )

        db.add(emb)
        db.commit()
        db.refresh(emb)

        return emb

    @staticmethod
    def get_all_by_document(db: Session, document_id: int):

        return db.query(Embedding).filter(
            Embedding.document_id == document_id
        ).all()

    @staticmethod
    def delete_by_document(db: Session, document_id: int):

        db.query(Embedding).filter(
            Embedding.document_id == document_id
        ).delete()

        db.commit()


# ============================================================
# OTP CRUD
# ============================================================

class OTPCRUD:
    """OTP database operations"""

    @staticmethod
    def create(db: Session, user_id: int, otp_code: str, expires_at):

        otp = OTPCode(
            user_id=user_id,
            otp_code=otp_code,
            expires_at=expires_at
        )

        db.add(otp)
        db.commit()
        db.refresh(otp)

        return otp

    @staticmethod
    def get_valid_otp(db: Session, user_id: int, otp_code: str):

        return db.query(OTPCode).filter(
            OTPCode.user_id == user_id,
            OTPCode.otp_code == otp_code
        ).first()

    @staticmethod
    def delete(db: Session, otp_id: int):

        otp = db.query(OTPCode).filter(OTPCode.id == otp_id).first()

        if otp:
            db.delete(otp)
            db.commit()


# ============================================================
# SESSION CRUD
# ============================================================

class SessionCRUD:
    """Session database operations"""

    @staticmethod
    def create(db: Session, user_id: int, access_token: str, refresh_token: str, token_expires_at):

        session = UserSession(
            user_id=user_id,
            access_token=access_token,
            refresh_token=refresh_token,
            token_expires_at=token_expires_at
        )

        db.add(session)
        db.commit()
        db.refresh(session)

        return session

    @staticmethod
    def get_by_access_token(db: Session, access_token: str):

        return db.query(UserSession).filter(
            UserSession.access_token == access_token
        ).first()

    @staticmethod
    def delete(db: Session, access_token: str):

        session = db.query(UserSession).filter(
            UserSession.access_token == access_token
        ).first()

        if session:
            db.delete(session)
            db.commit()


# ============================================================
# ADMIN / MAINTENANCE
# ============================================================

class AdminDB:
    """Dangerous operations intended for maintenance only."""

    @staticmethod
    def nuke_all_data(db: Session):
        """
        Delete every row from every table in a safe dependency order.
        Leaves schema intact. Use only for full data reset.
        """
        # Child-most tables first to avoid FK violations
        db.query(Embedding).delete(synchronize_session=False)
        db.query(Message).delete(synchronize_session=False)
        db.query(Conversation).delete(synchronize_session=False)
        db.query(Document).delete(synchronize_session=False)
        db.query(UserSession).delete(synchronize_session=False)
        db.query(OTPCode).delete(synchronize_session=False)
        db.query(User).delete(synchronize_session=False)
        db.commit()
