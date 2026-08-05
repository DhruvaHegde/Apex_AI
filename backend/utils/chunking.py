"""
VIDYASETU-AI Text Chunking
Text splitting and chunking utilities for RAG
"""

import re
import logging
from typing import List
from ..config import CHUNK_SIZE, CHUNK_OVERLAP

logger = logging.getLogger(__name__)

def chunk_text(
    text: str,
    chunk_size: int = CHUNK_SIZE,
    overlap: int = CHUNK_OVERLAP
) -> List[str]:
    """
    Split text into overlapping chunks
    
    Args:
        text: Text to chunk
        chunk_size: Target chunk size in words
        overlap: Overlap size in words
        
    Returns:
        List of text chunks
    """
    if not text or chunk_size <= 0:
        return []
    
    # Split into sentences for better chunking
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    sentences = [s for s in sentences if s]  # Remove empty
    
    chunks = []
    current_chunk_words = []
    
    for sentence in sentences:
        words = sentence.split()
        current_chunk_words.extend(words)
        
        # Create chunk when size is reached
        if len(current_chunk_words) >= chunk_size:
            chunk = ' '.join(current_chunk_words[:chunk_size])
            chunks.append(chunk)
            
            # Keep overlap
            current_chunk_words = current_chunk_words[chunk_size - overlap:]
    
    # Add remaining text as final chunk
    if current_chunk_words:
        chunk = ' '.join(current_chunk_words)
        if chunk not in chunks:  # Avoid duplicate final chunk
            chunks.append(chunk)
    
    logger.debug(f"Created {len(chunks)} chunks from text of {len(text)} characters")
    return chunks

def chunk_by_size(
    text: str,
    chunk_size: int = CHUNK_SIZE,
    overlap: int = CHUNK_OVERLAP
) -> List[str]:
    """
    Split text into character-based chunks
    
    Args:
        text: Text to chunk
        chunk_size: Target chunk size in characters
        overlap: Overlap size in characters
        
    Returns:
        List of text chunks
    """
    if not text or chunk_size <= 0:
        return []
    
    chunks = []
    start = 0
    
    while start < len(text):
        # Find chunk end
        end = min(start + chunk_size, len(text))
        
        # Try to break on word boundary
        if end < len(text):
            last_space = text.rfind(' ', start, end)
            if last_space > start:
                end = last_space
        
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        
        # Move start with overlap
        start = end - overlap if end < len(text) else len(text)
    
    logger.debug(f"Created {len(chunks)} character-based chunks")
    return chunks

def chunk_by_sections(
    text: str,
    section_markers: List[str] = None
) -> List[str]:
    """
    Split text by section markers (headings, etc.)
    
    Args:
        text: Text to chunk
        section_markers: List of regex patterns for section markers
        
    Returns:
        List of text chunks
    """
    if section_markers is None:
        # Default to common markdown/heading patterns
        section_markers = [
            r'^#+\s+',  # Markdown headings
            r'^[A-Z][A-Z\s]+$',  # ALL CAPS headings
            r'^\d+\.\s+',  # Numbered sections
        ]
    
    chunks = [text]
    
    for marker in section_markers:
        new_chunks = []
        for chunk in chunks:
            parts = re.split(marker, chunk, flags=re.MULTILINE)
            new_chunks.extend([p for p in parts if p.strip()])
        chunks = new_chunks
    
    logger.debug(f"Created {len(chunks)} section-based chunks")
    return chunks

def merge_small_chunks(
    chunks: List[str],
    min_size: int = 50
) -> List[str]:
    """
    Merge chunks that are too small
    
    Args:
        chunks: List of chunks
        min_size: Minimum chunk size
        
    Returns:
        List of merged chunks
    """
    merged = []
    current = ""
    
    for chunk in chunks:
        if len(current) + len(chunk) < min_size:
            current = (current + " " + chunk).strip()
        else:
            if current:
                merged.append(current)
            current = chunk
    
    if current:
        merged.append(current)
    
    return merged

def split_long_chunks(
    chunks: List[str],
    max_size: int = None
) -> List[str]:
    """
    Split chunks that are too large
    
    Args:
        chunks: List of chunks
        max_size: Maximum chunk size
        
    Returns:
        List of split chunks
    """
    max_size = max_size or CHUNK_SIZE * 2
    split = []
    
    for chunk in chunks:
        if len(chunk) > max_size:
            # Split recursively
            sub_chunks = chunk_by_size(chunk, chunk_size=max_size)
            split.extend(sub_chunks)
        else:
            split.append(chunk)
    
    return split

def estimate_tokens(text: str) -> int:
    """
    Rough estimate of token count
    
    Args:
        text: Text to estimate
        
    Returns:
        Estimated token count
    """
    # Rough estimate: 1 token ≈ 4 characters for English
    # Or: 1 token ≈ 0.75 words
    words = len(text.split())
    return max(1, int(words / 0.75))

def validate_chunk(chunk: str, min_length: int = 10) -> bool:
    """
    Validate if chunk is meaningful
    
    Args:
        chunk: Chunk to validate
        min_length: Minimum characters
        
    Returns:
        True if valid, False otherwise
    """
    if not chunk or len(chunk) < min_length:
        return False
    
    # Check for too many special characters
    special_chars = sum(1 for char in chunk if not char.isalnum() and char != ' ')
    if special_chars / len(chunk) > 0.3:
        return False
    
    return True
