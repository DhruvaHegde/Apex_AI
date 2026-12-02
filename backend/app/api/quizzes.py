from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.quiz import Quiz, DifficultyEnum
from app.models.quiz_question import QuizQuestion
from app.models.quiz_attempt import QuizAttempt
from app.models.document import Document, DocStatusEnum
from app.models.document_chunk import DocumentChunk
from app.services.ollama_service import OllamaService
import json

router = APIRouter()

from app.core.auth import get_current_user
from app.models.user import User

class QuizGenerateRequest(BaseModel):
    topic: str
    difficulty: str = "beginner"
    question_count: int = 5

class QuizGenerateFromDocumentRequest(BaseModel):
    document_id: int
    question_count: int
    difficulty: str = "medium"

class QuizAttemptRequest(BaseModel):
    quiz_id: int
    score: int
    correct_answers: int
    wrong_answers: int

@router.get("/quizzes")
def get_user_quizzes(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    attempts = db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id).order_by(QuizAttempt.completed_at.desc()).all()
    results = []
    for a in attempts:
        results.append({
            "id": a.id,
            "quiz_id": a.quiz_id,
            "topic": a.quiz.topic,
            "score": int((a.correct_answers / a.quiz.total_questions) * 100) if a.quiz.total_questions else 0,
            "date": a.completed_at.strftime("%Y-%m-%d %H:%M")
        })
    return {"status": "ok", "quizzes": results}

@router.post("/quizzes/generate")
async def generate_quiz(request: QuizGenerateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    health = await OllamaService.check_health()
    if health["engine_status"] != "online":
        raise HTTPException(503, "Ollama is not running.")
        
    prompt = f"""Generate a {request.difficulty} multiple-choice quiz about {request.topic} with exactly {request.question_count} questions.
    Return ONLY a valid JSON array of objects. Each object must have:
    - "question": string
    - "option_a": string
    - "option_b": string
    - "option_c": string
    - "option_d": string
    - "correct_option": string (must be exactly 'A', 'B', 'C', or 'D')
    - "explanation": string
    - "topic": string
    Do not add markdown formatting or text outside the JSON array."""
    
    try:
        response_text = await OllamaService.generate_chat([{"role": "user", "content": prompt}])
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        try:
            questions_data = json.loads(response_text.strip())
        except json.JSONDecodeError:
            start = response_text.find('[')
            end = response_text.rfind(']')
            if start != -1 and end != -1:
                questions_data = json.loads(response_text[start:end+1])
            else:
                raise
        
        quiz = Quiz(
            user_id=current_user.id,
            title=f"{request.topic} Quiz",
            topic=request.topic,
            difficulty=request.difficulty,
            total_questions=len(questions_data)
        )
        db.add(quiz)
        db.commit()
        db.refresh(quiz)
        
        for q in questions_data:
            qq = QuizQuestion(
                quiz_id=quiz.id,
                question=q["question"],
                option_a=q["option_a"],
                option_b=q["option_b"],
                option_c=q["option_c"],
                option_d=q["option_d"],
                correct_option=q["correct_option"],
                explanation=q["explanation"]
            )
            db.add(qq)
        db.commit()
        
        db.refresh(quiz)
        
        return {
            "status": "success",
            "quiz_id": quiz.id,
            "questions": questions_data
        }
    except Exception as e:
        raise HTTPException(500, f"Failed to generate quiz: {str(e)}")

@router.post("/quizzes/generate-from-document")
async def generate_quiz_from_document(request: QuizGenerateFromDocumentRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc = db.query(Document).filter(Document.id == request.document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(404, "Document not found.")
    if doc.status != DocStatusEnum.ready:
        raise HTTPException(400, "Document is not fully processed yet.")
        
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == request.document_id).all()
    if not chunks:
        raise HTTPException(400, "Document has no extractable text.")
        
    context_text = ""
    step = max(1, len(chunks) // 15)
    selected = chunks[0::step][:15]
    for c in selected:
        context_text += c.text + "\n\n"
        if len(context_text) > 10000:
            break
            
    if len(context_text.strip()) < 100:
        raise HTTPException(400, "Not enough content to generate a quiz.")
        
    health = await OllamaService.check_health()
    if health["engine_status"] != "online":
        raise HTTPException(503, "Ollama is not running.")
        
    # Map UI difficulty (easy/medium/hard) to DB enum (beginner/intermediate/advanced)
    difficulty_map = {
        "easy": "beginner",
        "medium": "intermediate",
        "hard": "advanced"
    }
    db_difficulty = difficulty_map.get(request.difficulty.lower(), "intermediate")

    prompt = f"""Generate a {request.difficulty} multiple-choice quiz with exactly {request.question_count} questions based ONLY on the following document content.
    Do not invent information outside this content.
    Return ONLY a valid JSON array of objects. Each object must have:
    - "question": string
    - "option_a": string
    - "option_b": string
    - "option_c": string
    - "option_d": string
    - "correct_option": string (must be exactly 'A', 'B', 'C', or 'D')
    - "explanation": string
    - "topic": string (A 1-3 word topic classification for this question based on the document)
    Do not add markdown formatting or text outside the JSON array.
    
    DOCUMENT CONTENT:
    {context_text}
    """
    
    try:
        response_text = await OllamaService.generate_chat([{"role": "user", "content": prompt}])
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        try:
            questions_data = json.loads(response_text.strip())
        except json.JSONDecodeError:
            start = response_text.find('[')
            end = response_text.rfind(']')
            if start != -1 and end != -1:
                questions_data = json.loads(response_text[start:end+1])
            else:
                raise
        
        quiz = Quiz(
            user_id=current_user.id,
            title=f"Quiz on {doc.filename}",
            topic=doc.filename,
            difficulty=db_difficulty,
            total_questions=len(questions_data)
        )
        db.add(quiz)
        db.commit()
        db.refresh(quiz)
        
        for q in questions_data:
            qq = QuizQuestion(
                quiz_id=quiz.id,
                question=q["question"],
                option_a=q["option_a"],
                option_b=q["option_b"],
                option_c=q["option_c"],
                option_d=q["option_d"],
                correct_option=q["correct_option"],
                explanation=q["explanation"]
            )
            db.add(qq)
        db.commit()
        db.refresh(quiz)
        
        return {
            "status": "success",
            "quiz_id": quiz.id,
            "questions": questions_data
        }
    except json.JSONDecodeError:
        raise HTTPException(500, "Ollama generated malformed JSON.")
    except Exception as e:
        raise HTTPException(500, f"Failed to generate quiz: {str(e)}")

@router.post("/quizzes/submit")
def submit_quiz(request: QuizAttemptRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    attempt = QuizAttempt(
        user_id=current_user.id,
        quiz_id=request.quiz_id,
        score=request.score,
        correct_answers=request.correct_answers,
        wrong_answers=request.wrong_answers
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return {"status": "success", "attempt_id": attempt.id}
