from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
from datetime import datetime

from app.core.database import get_db
from app.models.document import Document, DocStatusEnum
from app.models.document_chunk import DocumentChunk
from app.services.document_extractor import DocumentExtractor
from app.services.chunking_service import ChunkingService
from app.services.rag_service import RAGService
from pydantic import BaseModel

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "documents")

class DocumentResponse(BaseModel):
    id: int
    filename: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    status: str
    created_at: datetime

def process_document_task(doc_id: int):
    # This runs in background
    db = next(get_db())
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        return
        
    try:
        doc.status = DocStatusEnum.processing
        db.commit()
        
        # 1. Extract
        extracted_pages = DocumentExtractor.extract_text(doc.storage_path, doc.file_type)
        
        # 2. Chunk
        raw_chunks = ChunkingService.chunk_document(extracted_pages)
        
        if not raw_chunks:
            raise Exception("No text could be extracted.")
            
        # 3. Save Chunks to DB
        db_chunks = []
        for rc in raw_chunks:
            chunk = DocumentChunk(
                document_id=doc.id,
                chunk_index=rc["chunk_index"],
                page_number=rc["page_number"],
                text=rc["text"]
            )
            db.add(chunk)
            db_chunks.append(chunk)
            
        db.commit()
        for c in db_chunks:
            db.refresh(c)
            
        # 4. Index
        RAGService.index_chunks(db_chunks)
        
        doc.status = DocStatusEnum.ready
        db.commit()
        
    except Exception as e:
        print(f"Doc Processing Error: {e}")
        doc.status = DocStatusEnum.error
        db.commit()

from app.core.auth import get_current_user
from app.models.user import User

@router.post("/documents", response_model=DocumentResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
        
    allowed_types = ["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    if file.content_type not in allowed_types and not file.filename.endswith((".pdf", ".txt", ".docx")):
        raise HTTPException(400, "Unsupported file format. Use PDF, TXT, or DOCX.")
        
    file_ext = os.path.splitext(file.filename)[1]
    storage_filename = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{file.filename}"
    storage_path = os.path.join(UPLOAD_DIR, storage_filename)
    
    with open(storage_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    doc = Document(
        user_id=current_user.id,
        filename=file.filename,
        file_type=file.content_type,
        file_size=os.path.getsize(storage_path),
        storage_path=storage_path,
        status=DocStatusEnum.processing
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    
    background_tasks.add_task(process_document_task, doc.id)
    
    return doc

@router.get("/documents", response_model=List[DocumentResponse])
def get_documents(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    docs = db.query(Document).filter(Document.user_id == current_user.id).all()
    return docs

@router.delete("/documents/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(404, "Document not found")
        
    # Delete chunks from FAISS
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).all()
    if chunks:
        RAGService.remove_document_chunks([c.id for c in chunks])
        
    # DB cascade handles chunk rows if configured, but let's be explicit
    db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).delete()
    db.delete(doc)
    db.commit()
    
    if os.path.exists(doc.storage_path):
        os.remove(doc.storage_path)
        
    return {"status": "deleted"}

