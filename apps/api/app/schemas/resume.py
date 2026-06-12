import uuid

from pydantic import BaseModel


class ResumeUploadOut(BaseModel):
    id: uuid.UUID
    original_filename: str
    file_url: str
    file_type: str
    extracted_text_preview: str
