import os
from sqlalchemy.orm import Session
from app.services.document_extractor import DocumentExtractor
from app.services.chunking_service import ChunkingService
from app.services.rag_service import RAGService
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
import pytest

def test_extract_txt():
    path = os.path.join(os.path.dirname(__file__), "test_doc.txt")
    pages = DocumentExtractor.extract_text(path, "text/plain")
    assert len(pages) == 1
    assert "Operating Systems are important" in pages[0]["text"]

def test_chunking():
    pages = [{"page_number": 1, "text": "Word " * 1200}]
    chunks = ChunkingService.chunk_document(pages)
    assert len(chunks) > 1
    assert chunks[0]["page_number"] == 1

import tempfile
import shutil

@pytest.fixture
def isolated_rag_store():
    temp_dir = tempfile.mkdtemp(prefix="test_faiss_")
    orig_dir = RAGService.VECTOR_STORE_DIR
    orig_path = RAGService.INDEX_PATH
    RAGService.VECTOR_STORE_DIR = temp_dir
    RAGService.INDEX_PATH = os.path.join(temp_dir, "index.faiss")
    try:
        yield temp_dir
    finally:
        RAGService.VECTOR_STORE_DIR = orig_dir
        RAGService.INDEX_PATH = orig_path
        shutil.rmtree(temp_dir, ignore_errors=True)

def test_rag_pipeline(db_session: Session, isolated_rag_store):
    doc = Document(user_id=1, filename="test_doc.txt", file_type="text/plain", storage_path="x")
    db_session.add(doc)
    db_session.commit()
    db_session.refresh(doc)
    
    chunk = DocumentChunk(document_id=doc.id, chunk_index=0, page_number=1, text="Operating Systems are important. CPU scheduling is a key topic.")
    db_session.add(chunk)
    db_session.commit()
    db_session.refresh(chunk)
    
    # Test Indexing
    RAGService.index_chunks([chunk])
    
    # Test Retrieval
    results = RAGService.retrieve_context("CPU scheduling", db_session, top_k=1)
    assert len(results) > 0
    assert "CPU scheduling" in results[0]["text"]
    assert results[0]["filename"] == "test_doc.txt"
    
    # Clean up FAISS
    RAGService.remove_document_chunks([chunk.id])
    results = RAGService.retrieve_context("CPU scheduling", db_session, top_k=1)
    assert len(results) == 0

