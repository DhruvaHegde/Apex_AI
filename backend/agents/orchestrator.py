"""
Agent Orchestrator for VIDYASETU-AI PRO

Responsible for coordinating:

1. Conversation management
2. RAG document retrieval
3. LLM response generation
4. Message persistence
"""

from sqlalchemy.orm import Session

from backend.services.llm_service import LLMService
from backend.services.rag_service import RAGService
from backend.database.crud import MessageCRUD, ConversationCRUD
from backend.utils.logger import get_logger

logger = get_logger(__name__)


class AgentOrchestrator:
    """
    Main AI agent controller.

    Handles the flow:
    User Input → Context Retrieval → LLM Generation → Store Message
    """

    def __init__(self):
        self.llm_service = LLMService()
        self.rag_service = RAGService()

    async def process_message(
        self,
        db: Session,
        conversation_id: int,
        user_message: str,
        model_name: str = "mistral"
    ):
        """
        Main pipeline for handling user messages
        """

        try:

            # ------------------------------------------------
            # 1 Retrieve conversation history
            # ------------------------------------------------

            history = MessageCRUD.get_all_by_conversation(
                db,
                conversation_id,
                limit=50
            )

            messages = []

            for msg in history:
                messages.append({
                    "role": msg.role,
                    "content": msg.content
                })

            # Add latest user message
            messages.append({
                "role": "user",
                "content": user_message
            })

            # ------------------------------------------------
            # 2 RAG Context Retrieval
            # ------------------------------------------------

            rag_context = self.rag_service.search(user_message)

            context_prompt = ""

            if rag_context:
                context_prompt = "\n\nRelevant context:\n"

                for chunk in rag_context:
                    context_prompt += f"{chunk}\n"

            # ------------------------------------------------
            # 3 Build final prompt
            # ------------------------------------------------

            final_prompt = user_message + context_prompt

            # ------------------------------------------------
            # 4 Generate LLM response
            # ------------------------------------------------

            response = await self.llm_service.generate_response(
                prompt=final_prompt,
                model=model_name
            )

            assistant_reply = response.get("response", "")

            tokens_used = response.get("tokens", None)

            # ------------------------------------------------
            # 5 Store user message
            # ------------------------------------------------

            MessageCRUD.create(
                db=db,
                conversation_id=conversation_id,
                role="user",
                content=user_message
            )

            # ------------------------------------------------
            # 6 Store assistant message
            # ------------------------------------------------

            MessageCRUD.create(
                db=db,
                conversation_id=conversation_id,
                role="assistant",
                content=assistant_reply,
                model_used=model_name,
                tokens_used=tokens_used
            )

            # ------------------------------------------------
            # 7 Update conversation timestamp
            # ------------------------------------------------

            ConversationCRUD.update_title(
                db,
                conversation_id,
                title=None
            )

            return {
                "success": True,
                "response": assistant_reply
            }

        except Exception as e:

            logger.error(f"Agent orchestration failed: {e}")

            return {
                "success": False,
                "error": str(e)
            }