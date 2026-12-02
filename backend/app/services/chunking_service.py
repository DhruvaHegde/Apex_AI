from typing import List, Dict, Any
import re

class ChunkingService:
    CHUNK_SIZE = 1000
    OVERLAP = 200

    @staticmethod
    def chunk_document(extracted_pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        chunks = []
        chunk_index = 0
        
        for page in extracted_pages:
            page_number = page.get("page_number")
            text = page.get("text", "")
            
            # Simple split by paragraphs then sentences if needed, 
            # for now we'll do overlapping character chunks on words
            words = text.split()
            current_chunk = []
            current_length = 0
            
            for word in words:
                current_chunk.append(word)
                current_length += len(word) + 1 # +1 for space
                
                if current_length >= ChunkingService.CHUNK_SIZE:
                    chunks.append({
                        "chunk_index": chunk_index,
                        "page_number": page_number,
                        "text": " ".join(current_chunk)
                    })
                    chunk_index += 1
                    
                    # Backtrack for overlap
                    overlap_length = 0
                    overlap_chunk = []
                    for w in reversed(current_chunk):
                        overlap_chunk.insert(0, w)
                        overlap_length += len(w) + 1
                        if overlap_length >= ChunkingService.OVERLAP:
                            break
                    current_chunk = overlap_chunk
                    current_length = sum(len(w) + 1 for w in current_chunk)
            
            if current_chunk and current_length >= 50: # Don't add tiny trailing chunks
                chunks.append({
                    "chunk_index": chunk_index,
                    "page_number": page_number,
                    "text": " ".join(current_chunk)
                })
                chunk_index += 1
                
        return chunks
