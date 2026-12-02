import os
import numpy as np
import faiss
from typing import List, Dict, Any, Optional
from sentence_transformers import SentenceTransformer
from app.models.document_chunk import DocumentChunk
from sqlalchemy.orm import Session
from dotenv import load_dotenv

load_dotenv()

# We load the model lazily to save memory
_embedding_model = None

def get_embedding_model():
    global _embedding_model
    if _embedding_model is None:
        model_name = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
        _embedding_model = SentenceTransformer(model_name)
    return _embedding_model

class RAGService:
    VECTOR_STORE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "vector_store")
    INDEX_PATH = os.path.join(VECTOR_STORE_DIR, "index.faiss")
    
    @staticmethod
    def _get_index(dim: int) -> faiss.IndexIDMap:
        if not os.path.exists(RAGService.VECTOR_STORE_DIR):
            os.makedirs(RAGService.VECTOR_STORE_DIR)
            
        if os.path.exists(RAGService.INDEX_PATH):
            return faiss.read_index(RAGService.INDEX_PATH)
            
        index = faiss.IndexFlatL2(dim)
        return faiss.IndexIDMap(index)
        
    @staticmethod
    def _save_index(index: faiss.IndexIDMap):
        if not os.path.exists(RAGService.VECTOR_STORE_DIR):
            os.makedirs(RAGService.VECTOR_STORE_DIR)
        faiss.write_index(index, RAGService.INDEX_PATH)

    @staticmethod
    def index_chunks(chunks: List[DocumentChunk]):
        if not chunks:
            return
            
        model = get_embedding_model()
        texts = [chunk.text for chunk in chunks]
        ids = np.array([chunk.id for chunk in chunks], dtype=np.int64)
        
        embeddings = model.encode(texts, convert_to_numpy=True)
        dim = embeddings.shape[1]
        
        index = RAGService._get_index(dim)
        index.add_with_ids(embeddings, ids)
        RAGService._save_index(index)

    @staticmethod
    def remove_document_chunks(chunk_ids: List[int]):
        if not chunk_ids or not os.path.exists(RAGService.INDEX_PATH):
            return
            
        index = faiss.read_index(RAGService.INDEX_PATH)
        ids_to_remove = np.array(chunk_ids, dtype=np.int64)
        index.remove_ids(ids_to_remove)
        RAGService._save_index(index)

    @staticmethod
    def retrieve_context(query: str, db: Session, top_k: int = 5) -> List[Dict[str, Any]]:
        if not os.path.exists(RAGService.INDEX_PATH):
            return []
            
        model = get_embedding_model()
        query_embedding = model.encode([query], convert_to_numpy=True)
        
        index = faiss.read_index(RAGService.INDEX_PATH)
        if index.ntotal == 0:
            return []
            
        # Search
        distances, I = index.search(query_embedding, min(top_k, index.ntotal))
        
        results = []
        for dist, chunk_id in zip(distances[0], I[0]):
            if chunk_id == -1:
                continue
            chunk = db.query(DocumentChunk).filter(DocumentChunk.id == int(chunk_id)).first()
            if chunk and chunk.document:
                results.append({
                    "text": chunk.text,
                    "filename": chunk.document.filename,
                    "page": chunk.page_number,
                    "distance": float(dist)
                })
                
        return results
