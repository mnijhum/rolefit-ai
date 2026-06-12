import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ResumeVersionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    resume_id: uuid.UUID
    job_description_id: uuid.UUID
    title: str | None
    status: str
    analysis_json: dict[str, Any] | None
    resume_json: dict[str, Any] | None
    template_id: str | None
    has_pdf: bool
    pdf_url: str | None = None
    created_at: datetime
    updated_at: datetime


class ResumeVersionListItem(BaseModel):
    """List view: metadata only, never the full resume_json."""

    id: uuid.UUID
    title: str | None
    status: str
    match_score: int | None
    has_pdf: bool
    pdf_url: str | None = None
    created_at: datetime
    updated_at: datetime


class ResumeVersionUpdate(BaseModel):
    resume_json: dict[str, Any]


class PdfDownloadResponse(BaseModel):
    pdf_url: str
    version_id: uuid.UUID
    expires_in: int


class ExportPdfResponse(PdfDownloadResponse):
    pass
