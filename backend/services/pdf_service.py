"""
PDF processing service
Extracts text from uploaded documents
"""

import pdfplumber
import tempfile


def extract_text_from_pdf(file_bytes: bytes):

    text = ""

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:

        tmp.write(file_bytes)
        tmp_path = tmp.name

    with pdfplumber.open(tmp_path) as pdf:

        for page in pdf.pages:

            page_text = page.extract_text()

            if page_text:
                text += page_text + "\n"

    return text