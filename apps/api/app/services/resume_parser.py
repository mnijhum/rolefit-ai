"""Extract plain text from uploaded resume files (.pdf, .docx, .txt)."""

import io
import re

import pymupdf
from docx import Document

SUPPORTED_EXTENSIONS = {"pdf", "docx", "txt"}


class UnsupportedFileTypeError(Exception):
    """Raised when the file type is not supported."""


class ResumeParseError(Exception):
    """Raised when text extraction fails."""


def _normalize_text(text: str) -> str:
    """Strip trailing spaces and collapse runs of blank lines."""
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.splitlines()]
    normalized = re.sub(r"\n{3,}", "\n\n", "\n".join(lines))
    return normalized.strip()


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        with pymupdf.open(stream=file_bytes, filetype="pdf") as doc:
            text = "\n".join(page.get_text() for page in doc)
    except Exception as exc:
        raise ResumeParseError("Could not read the PDF file") from exc
    return _normalize_text(text)


def extract_text_from_docx(file_bytes: bytes) -> str:
    try:
        document = Document(io.BytesIO(file_bytes))
        parts = [paragraph.text for paragraph in document.paragraphs]
        for table in document.tables:
            for row in table.rows:
                parts.append(" ".join(cell.text for cell in row.cells))
        text = "\n".join(parts)
    except Exception as exc:
        raise ResumeParseError("Could not read the DOCX file") from exc
    return _normalize_text(text)


def extract_text_from_txt(file_bytes: bytes) -> str:
    try:
        text = file_bytes.decode("utf-8", errors="replace")
    except Exception as exc:
        raise ResumeParseError("Could not read the text file") from exc
    return _normalize_text(text)


def get_file_extension(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def extract_resume_text(file_bytes: bytes, filename: str, content_type: str) -> str:
    extension = get_file_extension(filename)
    if extension == "pdf":
        return extract_text_from_pdf(file_bytes)
    if extension == "docx":
        return extract_text_from_docx(file_bytes)
    if extension == "txt":
        return extract_text_from_txt(file_bytes)
    raise UnsupportedFileTypeError(
        f"Unsupported file type '{extension or content_type}'. "
        "Supported types: pdf, docx, txt."
    )
