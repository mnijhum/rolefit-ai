from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class Plan(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "plans"

    name: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    display_name: Mapped[str] = mapped_column(String, nullable=False)
    daily_tailor_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    daily_pdf_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    monthly_tailor_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    monthly_pdf_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    price_cents: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    currency: Mapped[str] = mapped_column(String, nullable=False, default="usd")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
