"""
Offline-friendly embedding utilities.
Falls back to a deterministic hash-based vector when transformer weights
are not available locally (common in air-gapped setups).
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Iterable, List

import numpy as np


def _load_sentence_transformer():
    """
    Attempt to load a local SentenceTransformer model without hitting the network.
    If the model files are not present, we return None and rely on the hash fallback.
    """

    try:
        from sentence_transformers import SentenceTransformer

        model_name = os.getenv("SENTENCE_TRANSFORMER_MODEL", "all-MiniLM-L6-v2")
        cache_dir = Path(os.getenv("SENTENCE_TRANSFORMER_CACHE", "knowledge_base/.models"))
        cache_dir.mkdir(parents=True, exist_ok=True)

        return SentenceTransformer(
            model_name,
            cache_folder=str(cache_dir),
            local_files_only=True  # Never attempt an online download in offline mode
        )
    except Exception:
        return None


_MODEL = _load_sentence_transformer()
DEFAULT_DIMENSION = (
    _MODEL.get_sentence_embedding_dimension()
    if _MODEL
    else int(os.getenv("EMBEDDING_DIMENSION", 384))
)


def hash_embed(text: str, dimension: int = DEFAULT_DIMENSION) -> np.ndarray:
    """
    Simple hashing trick to produce a fixed-size embedding without external assets.
    """

    vector = np.zeros(dimension, dtype="float32")

    for token in text.split():
        vector[hash(token) % dimension] += 1.0

    norm = np.linalg.norm(vector)
    if norm:
        vector /= norm

    return vector


def embed_texts(texts: Iterable[str], dimension: int | None = None) -> np.ndarray:
    """
    Embed a batch of texts, preferring a locally cached transformer model.
    Falls back to the deterministic hash embedding when the model is unavailable.
    """

    dim = dimension or DEFAULT_DIMENSION

    if _MODEL and _MODEL.get_sentence_embedding_dimension() == dim:
        try:
            vectors: List[np.ndarray] = _MODEL.encode(
                list(texts),
                convert_to_numpy=True,
                normalize_embeddings=True
            )
            return np.array(vectors, dtype="float32")
        except Exception:
            # If anything goes wrong (e.g., missing weights), use the fallback below.
            pass

    return np.vstack([hash_embed(text, dim) for text in texts]).astype("float32")


def embed_one(text: str, dimension: int | None = None) -> np.ndarray:
    return embed_texts([text], dimension=dimension)[0]
