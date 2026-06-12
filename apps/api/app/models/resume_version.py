import uuid
from typing import TYPE_CHECKING, Any

from sqlalchemy import JSON, ForeignKey, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.job_description import JobDescription
    from app.models.resume import Resume
    from app.models.user import User


class ResumeVersion(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "resume_versions"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    resume_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("resumes.id"), nullable=False, index=True
    )
    job_description_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("job_descriptions.id"),
        nullable=False,
        index=True,
    )
    title: Mapped[str | None] = mapped_column(String)
    analysis_json: Mapped[dict[str, Any] | None] = mapped_column(JSON)
    resume_json: Mapped[dict[str, Any] | None] = mapped_column(JSON)
    template_id: Mapped[str | None] = mapped_column(String)
    pdf_url: Mapped[str | None] = mapped_column(String)
    pdf_s3_key: Mapped[str | None] = mapped_column(String)
    status: Mapped[str] = mapped_column(String, nullable=False, default="draft")

    user: Mapped["User"] = relationship(back_populates="resume_versions")
    resume: Mapped["Resume"] = relationship(back_populates="versions")
    job_description: Mapped["JobDescription"] = relationship(
        back_populates="versions"
    )
