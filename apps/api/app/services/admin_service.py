import uuid
from datetime import date

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models import AdminAuditLog, Resume, ResumeVersion, UsageLimit, User
from app.schemas.admin import AdminUserOut


def build_admin_user_out(
    user: User, usage: UsageLimit | None = None
) -> AdminUserOut:
    return AdminUserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        image_url=user.image_url,
        plan=user.plan,
        role=user.role,
        status=user.status,
        daily_tailor_limit=user.daily_tailor_limit,
        daily_pdf_limit=user.daily_pdf_limit,
        monthly_tailor_limit=user.monthly_tailor_limit,
        monthly_pdf_limit=user.monthly_pdf_limit,
        created_at=user.created_at,
        today_tailor_count=usage.tailor_count if usage else 0,
        today_pdf_download_count=usage.pdf_download_count if usage else 0,
    )


def apply_user_filters(
    query,
    *,
    search: str | None,
    status: str | None,
    role: str | None,
):
    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(User.email.ilike(term), User.name.ilike(term))
        )
    if status:
        query = query.where(User.status == status)
    if role:
        query = query.where(User.role == role)
    return query


def list_admin_users(
    db: Session,
    *,
    search: str | None,
    status: str | None,
    role: str | None,
    page: int,
    page_size: int,
) -> tuple[list[AdminUserOut], int]:
    filtered = select(User)
    filtered = apply_user_filters(
        filtered, search=search, status=status, role=role
    )

    total = db.scalar(select(func.count()).select_from(filtered.subquery())) or 0
    users = db.scalars(
        filtered.order_by(User.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    from app.services.usage_service import get_today_usage_map

    usage_map = get_today_usage_map(db, [user.id for user in users])
    items = [
        build_admin_user_out(user, usage_map.get(user.id))
        for user in users
    ]
    return items, total
