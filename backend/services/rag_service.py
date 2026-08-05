"""
RAG Service for VIDYASETU-AI
Handles document indexing and semantic retrieval without requiring internet access.
"""

from __future__ import annotations

import os
import pickle

import faiss
import numpy as np

from backend.services.offline_embedder import DEFAULT_DIMENSION, embed_texts

INDEX_PATH = "knowledge_base/faiss.index"
DOC_PATH = "knowledge_base/documents.pkl"

documents = []
dimension = DEFAULT_DIMENSION
index = faiss.IndexFlatL2(dimension)


def split_text(text, chunk_size=150):
    words = text.split()
    return [" ".join(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]


def index_document(text):
    """Chunk the text, embed locally, and persist to FAISS."""

    global documents

    chunks = split_text(text)
    if not chunks:
        return

    embeddings = embed_texts(chunks, dimension=index.d)
    index.add(embeddings)

    documents.extend(chunks)
    save_index()


def retrieve_context(query, k=3):
    if index.ntotal == 0:
        return ""

    query_embedding = embed_texts([query], dimension=index.d)
    distances, indices = index.search(query_embedding, k)

    results = [
        documents[idx]
        for idx in indices[0]
        if idx < len(documents)
    ]

    return "\n".join(results)


def save_index():
    os.makedirs("knowledge_base", exist_ok=True)
    faiss.write_index(index, INDEX_PATH)

    with open(DOC_PATH, "wb") as f:
        pickle.dump(documents, f)


def load_index():
    global index, documents, dimension

    if os.path.exists(INDEX_PATH):
        index = faiss.read_index(INDEX_PATH)
        dimension = index.d

    if os.path.exists(DOC_PATH):
        with open(DOC_PATH, "rb") as f:
            documents = pickle.load(f)


# Load index on startup
load_index()
