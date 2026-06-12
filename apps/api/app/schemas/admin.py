import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AdminUserOut(BaseModel):
    """Basic user info for the admin portal. Never include resume content here."""

    id: uuid.UUID
    email: str
    name: str | None
    image_url: str | None
    plan: str
    role: str
    status: str
    daily_tailor_limit: int | None
    daily_pdf_limit: int | None
    monthly_tailor_limit: int | None
    monthly_pdf_limit: int | None
    created_at: datetime
    today_tailor_count: int = 0
    today_pdf_download_count: int = 0


class AdminUserListOut(BaseModel):
    items: list[AdminUserOut]
    total: int
    page: int
    page_size: int


class UserLimitsUpdate(BaseModel):
    """Set a field to null to clear the override and fall back to plan defaults."""

    daily_tailor_limit: int | None = None
    daily_pdf_limit: int | None = None
    monthly_tailor_limit: int | None = None
    monthly_pdf_limit: int | None = None

    @field_validator(
        "daily_tailor_limit",
        "daily_pdf_limit",
        "monthly_tailor_limit",
        "monthly_pdf_limit",
    )
    @classmethod
    def limits_non_negative(cls, value: int | None) -> int | None:
        if value is not None and value < 0:
            raise ValueError("Limits cannot be negative")
        return value


class UserStatusUpdate(BaseModel):
    status: Literal["active", "suspended"]


class UserRoleUpdate(BaseModel):
    role: Literal["user", "admin"]


class UsageSummaryOut(BaseModel):
    total_users: int
    active_users: int
    suspended_users: int
    admin_users: int
    total_resumes: int
    total_resume_versions: int
    total_pdf_exports: int
    today_tailor_count: int
    today_pdf_download_count: int


class AuditLogOut(BaseModel):
    id: uuid.UUID
    action: str
    admin_email: str | None
    target_user_email: str | None
    metadata_json: dict | None
    created_at: datetime


class AuditLogListOut(BaseModel):
    items: list[AuditLogOut]
    total: int
    page: int
    page_size: int
