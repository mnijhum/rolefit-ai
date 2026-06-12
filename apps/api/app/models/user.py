from typing import TYPE_CHECKING

from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.job_description import JobDescription
    from app.models.resume import Resume
    from app.models.resume_version import ResumeVersion
    from app.models.usage_limit import UsageLimit


class User(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    name: Mapped[str | None] = mapped_column(String)
    image_url: Mapped[str | None] = mapped_column(String)
    provider: Mapped[str | None] = mapped_column(String)
    provider_account_id: Mapped[str | None] = mapped_column(String)
    # Maps to Plan.name later; kept as a plain string for now.
    plan: Mapped[str] = mapped_column(String, nullable=False, default="free")
    role: Mapped[str] = mapped_column(
        String, nullable=False, default="user", server_default="user"
    )
    status: Mapped[str] = mapped_column(
        String, nullable=False, default="active", server_default="active"
    )
    # User-specific limit overrides. When null, the plan's defaults apply.
    daily_tailor_limit: Mapped[int | None] = mapped_column(Integer)
    daily_pdf_limit: Mapped[int | None] = mapped_column(Integer)
    monthly_tailor_limit: Mapped[int | None] = mapped_column(Integer)
    monthly_pdf_limit: Mapped[int | None] = mapped_column(Integer)

    resumes: Mapped[list["Resume"]] = relationship(back_populates="user")
    job_descriptions: Mapped[list["JobDescription"]] = relationship(
        back_populates="user"
    )
    resume_versions: Mapped[list["ResumeVersion"]] = relationship(
        back_populates="user"
    )
    usage_limits: Mapped[list["UsageLimit"]] = relationship(back_populates="user")
