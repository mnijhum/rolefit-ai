import uuid
from datetime import date

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import UsageLimit, User
from app.schemas.usage import UserUsageOut

DEFAULT_FREE_DAILY_TAILOR_LIMIT = 3
DEFAULT_FREE_DAILY_PDF_LIMIT = 3


def get_effective_daily_tailor_limit(user: User) -> int:
    """User-specific override wins; otherwise the plan default applies."""
    if user.daily_tailor_limit is not None:
        return user.daily_tailor_limit
    return DEFAULT_FREE_DAILY_TAILOR_LIMIT


def get_effective_daily_pdf_limit(user: User) -> int:
    if user.daily_pdf_limit is not None:
        return user.daily_pdf_limit
    return DEFAULT_FREE_DAILY_PDF_LIMIT


def _get_today_usage(db: Session, user: User) -> UsageLimit | None:
    return db.scalar(
        select(UsageLimit).where(
            UsageLimit.user_id == user.id,
            UsageLimit.date == date.today(),
        )
    )


def get_today_usage_map(
    db: Session, user_ids: list[uuid.UUID]
) -> dict[uuid.UUID, UsageLimit]:
    if not user_ids:
        return {}
    rows = db.scalars(
        select(UsageLimit).where(
            UsageLimit.user_id.in_(user_ids),
            UsageLimit.date == date.today(),
        )
    ).all()
    return {row.user_id: row for row in rows}


def build_user_usage_out(db: Session, user: User) -> UserUsageOut:
    usage = _get_today_usage(db, user)
    tailor_limit = get_effective_daily_tailor_limit(user)
    pdf_limit = get_effective_daily_pdf_limit(user)
    tailor_used = usage.tailor_count if usage else 0
    pdf_used = usage.pdf_download_count if usage else 0
    return UserUsageOut(
        plan=user.plan,
        status=user.status,
        daily_tailor_limit=tailor_limit,
        daily_pdf_limit=pdf_limit,
        today_tailor_count=tailor_used,
        today_pdf_download_count=pdf_used,
        remaining_tailors_today=max(tailor_limit - tailor_used, 0),
        remaining_pdfs_today=max(pdf_limit - pdf_used, 0),
    )


def check_tailor_limit(db: Session, user: User) -> None:
    if user.status == "suspended":
        raise HTTPException(
            status_code=403,
            detail="Your account is suspended. Please contact support.",
        )

    limit = get_effective_daily_tailor_limit(user)
    usage = _get_today_usage(db, user)
    used = usage.tailor_count if usage else 0
    if used >= limit:
        raise HTTPException(
            status_code=429,
            detail="You have reached your daily tailoring limit.",
        )


def increment_tailor_count(db: Session, user: User) -> None:
    usage = _get_today_usage(db, user)
    if usage is None:
        usage = UsageLimit(
            user_id=user.id, date=date.today(), tailor_count=0, pdf_download_count=0
        )
        db.add(usage)
    usage.tailor_count += 1


def check_pdf_limit(db: Session, user: User) -> None:
    if user.status == "suspended":
        raise HTTPException(
            status_code=403,
            detail="Your account is suspended. Please contact support.",
        )

    limit = get_effective_daily_pdf_limit(user)
    usage = _get_today_usage(db, user)
    used = usage.pdf_download_count if usage else 0
    if used >= limit:
        raise HTTPException(
            status_code=429,
            detail="You have reached your daily PDF export limit.",
        )


def increment_pdf_download_count(db: Session, user: User) -> None:
    usage = _get_today_usage(db, user)
    if usage is None:
        usage = UsageLimit(
            user_id=user.id, date=date.today(), tailor_count=0, pdf_download_count=0
        )
        db.add(usage)
    usage.pdf_download_count += 1
