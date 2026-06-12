import uuid
from typing import Any

from pydantic import BaseModel, Field


class TailorGenerateRequest(BaseModel):
    resume_id: uuid.UUID
    title: str | None = None
    company: str | None = None
    job_description: str = Field(min_length=1)


class TailorGenerateResponse(BaseModel):
    version_id: uuid.UUID
    job_description_id: uuid.UUID
    match_score: int | None
    analysis_json: dict[str, Any]
    resume_json: dict[str, Any]
    status: str
