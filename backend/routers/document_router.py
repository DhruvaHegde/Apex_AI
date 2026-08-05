"""
Document upload router for VIDYASETU-AI
Handles PDF uploads and indexing into the RAG pipeline
"""

from io import BytesIO
from pathlib import Path
from uuid import uuid4
from xml.etree import ElementTree
import zipfile

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Form
from sqlalchemy.orm import Session

from backend.database.crud import DocumentCRUD
from backend.database.database import get_db
from backend.services.pdf_service import extract_text_from_pdf
from backend.services.rag_service import index_document, split_text

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

UPLOAD_DIR = Path("uploads")
ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}


def get_extension(filename: str) -> str:

    return (filename.rsplit(".", 1)[-1] if "." in filename else "").lower()


def extract_text_from_docx(file_bytes: bytes) -> str:

    with zipfile.ZipFile(BytesIO(file_bytes)) as archive:
        document_xml = archive.read("word/document.xml")

    root = ElementTree.fromstring(document_xml)
    text_nodes = [node.text for node in root.iter() if node.tag.endswith("}t") and node.text]

    return "\n".join(text_nodes)


def extract_text_from_txt(file_bytes: bytes) -> str:

    for encoding in ("utf-8", "utf-16", "latin-1"):
        try:
            return file_bytes.decode(encoding)
        except UnicodeDecodeError:
            continue

    return file_bytes.decode("utf-8", errors="ignore")


def extract_document_text(filename: str, file_bytes: bytes) -> str:

    extension = get_extension(filename)

    if extension == "pdf":
        return extract_text_from_pdf(file_bytes)
    if extension == "docx":
        return extract_text_from_docx(file_bytes)
    if extension == "txt":
        return extract_text_from_txt(file_bytes)

    raise HTTPException(status_code=400, detail="Unsupported document type")


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    user_id: int = Form(...),
    db: Session = Depends(get_db)
):

    try:

        extension = get_extension(file.filename or "")
        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Only PDF, DOCX, and TXT files are supported"
            )

        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty"
            )

        UPLOAD_DIR.mkdir(exist_ok=True)
        stored_filename = f"{uuid4().hex}-{file.filename}"
        file_path = UPLOAD_DIR / stored_filename
        file_path.write_bytes(content)

        text = extract_document_text(file.filename, content)
        chunk_count = len(split_text(text)) if text.strip() else 0

        if chunk_count:
            index_document(text)

        document = DocumentCRUD.create(
            db=db,
            user_id=user_id,
            filename=file.filename,
            file_path=str(file_path),
            file_size=len(content)
        )
        DocumentCRUD.update_index_status(
            db=db,
            document_id=document.id,
            chunk_count=chunk_count
        )

        return {
            "success": True,
            "message": "Document uploaded and indexed successfully",
            "data": {
                "id": document.id,
                "filename": document.filename,
                "file_size": document.file_size,
                "upload_date": document.upload_date.isoformat() if document.upload_date else None,
                "chunk_count": chunk_count
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("")
def get_documents(user_id: int, db: Session = Depends(get_db)):

    try:
        documents = DocumentCRUD.get_all_by_user(db=db, user_id=user_id)

        return {
            "success": True,
            "data": [
                {
                    "id": document.id,
                    "filename": document.filename,
                    "file_size": document.file_size,
                    "upload_date": document.upload_date.isoformat() if document.upload_date else None,
                    "is_indexed": document.is_indexed,
                    "chunk_count": document.chunk_count
                }
                for document in documents
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
