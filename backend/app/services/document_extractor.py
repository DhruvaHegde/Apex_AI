import os
from typing import List, Dict, Any
from PyPDF2 import PdfReader
import docx

class DocumentExtractor:
    @staticmethod
    def extract_text(file_path: str, file_type: str) -> List[Dict[str, Any]]:
        """
        Extracts text from a document.
        Returns a list of dicts: {"page_number": int or None, "text": str}
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")
            
        file_type = (file_type or "").lower()
        if file_type == "application/pdf" or file_path.lower().endswith(".pdf"):
            return DocumentExtractor._extract_pdf(file_path)
        elif file_type == "text/plain" or file_path.lower().endswith(".txt"):
            return DocumentExtractor._extract_txt(file_path)
        elif file_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document" or file_path.lower().endswith(".docx"):
            return DocumentExtractor._extract_docx(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    @staticmethod
    def _extract_pdf(file_path: str) -> List[Dict[str, Any]]:
        pages = []
        try:
            reader = PdfReader(file_path)
            for i, page in enumerate(reader.pages):
                text = page.extract_text()
                if text and text.strip():
                    pages.append({"page_number": i + 1, "text": text.strip()})
        except Exception as e:
            raise Exception(f"Failed to extract PDF: {str(e)}")
        return pages

    @staticmethod
    def _extract_txt(file_path: str) -> List[Dict[str, Any]]:
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                text = f.read()
                if text.strip():
                    return [{"page_number": 1, "text": text.strip()}]
                return []
        except UnicodeDecodeError:
            with open(file_path, "r", encoding="latin-1") as f:
                text = f.read()
                if text.strip():
                    return [{"page_number": 1, "text": text.strip()}]
                return []
        except Exception as e:
            raise Exception(f"Failed to extract TXT: {str(e)}")

    @staticmethod
    def _extract_docx(file_path: str) -> List[Dict[str, Any]]:
        try:
            doc = docx.Document(file_path)
            paragraphs = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
            if paragraphs:
                return [{"page_number": 1, "text": "\n".join(paragraphs)}]
            return []
        except Exception as e:
            raise Exception(f"Failed to extract DOCX: {str(e)}")
