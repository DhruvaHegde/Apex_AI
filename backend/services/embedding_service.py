"""
Embedding generation service.
Uses local assets only; falls back to a deterministic hash vector in offline mode.
"""

import numpy as np

from backend.services.offline_embedder import embed_one, embed_texts


class EmbeddingService:

    def embed(self, text: str):
        return np.array(embed_one(text), dtype="float32")

    def embed_batch(self, texts):
        return np.array(embed_texts(texts), dtype="float32")
