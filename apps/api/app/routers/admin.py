import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import AdminAuditLog, Resume, ResumeVersion, UsageLimit, User
from app.schemas.admin import (
    AdminUserListOut,
    AdminUserOut,
    AuditLogListOut,
    AuditLogOut,
    UsageSummaryOut,
    UserLimitsUpdate,
    UserRoleUpdate,
    UserStatusUpdate,
)
from app.services.admin_service import build_admin_user_out, list_admin_users
from app.services.auth_context import get_current_admin_user
from app.services.usage_service import get_today_usage_map

router = APIRouter(prefix="/api/admin", tags=["admin"])


def _get_target_user(db: Session, user_id: uuid.UUID) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def _admin_user_response(db: Session, user: User) -> AdminUserOut:
    usage_map = get_today_usage_map(db, [user.id])
    return build_admin_user_out(user, usage_map.get(user.id))


@router.get("/users", response_model=AdminUserListOut)
def list_users(
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    role: str | None = Query(default=None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> AdminUserListOut:
    del admin
    items, total = list_admin_users(
        db,
        search=search,
        status=status,
        role=role,
        page=page,
        page_size=page_size,
    )
    return AdminUserListOut(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.patch("/users/{user_id}/limits", response_model=AdminUserOut)
def update_user_limits(
    user_id: uuid.UUID,
    payload: UserLimitsUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> AdminUserOut:
    user = _get_target_user(db, user_id)

    changes = payload.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="No limit fields provided")

    for field, value in changes.items():
        setattr(user, field, value)

    db.add(
        AdminAuditLog(
            admin_user_id=admin.id,
            action="update_limits",
            target_user_id=user.id,
            metadata_json={k: v for k, v in changes.items()},
        )
    )
    db.commit()
    db.refresh(user)
    return _admin_user_response(db, user)


@router.patch("/users/{user_id}/status", response_model=AdminUserOut)
def update_user_status(
    user_id: uuid.UUID,
    payload: UserStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> AdminUserOut:
    user = _get_target_user(db, user_id)

    if admin.id == user.id and payload.status == "suspended":
        raise HTTPException(
            status_code=400,
            detail="You cannot suspend your own account",
        )

    previous_status = user.status
    user.status = payload.status

    db.add(
        AdminAuditLog(
            admin_user_id=admin.id,
            action="update_status",
            target_user_id=user.id,
            metadata_json={"from": previous_status, "to": payload.status},
        )
    )
    db.commit()
    db.refresh(user)
    return _admin_user_response(db, user)


@router.patch("/users/{user_id}/role", response_model=AdminUserOut)
def update_user_role(
    user_id: uuid.UUID,
    payload: UserRoleUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> AdminUserOut:
    user = _get_target_user(db, user_id)

    if admin.id == user.id and payload.role != "admin":
        raise HTTPException(
            status_code=400,
            detail="You cannot demote your own admin role",
        )

    previous_role = user.role
    user.role = payload.role

    db.add(
        AdminAuditLog(
            admin_user_id=admin.id,
            action="update_role",
            target_user_id=user.id,
            metadata_json={"from": previous_role, "to": payload.role},
        )
    )
    db.commit()
    db.refresh(user)
    return _admin_user_response(db, user)


@router.get("/audit-logs", response_model=AuditLogListOut)
def list_audit_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> AuditLogListOut:
    del admin
    total = db.scalar(select(func.count()).select_from(AdminAuditLog)) or 0
    logs = db.scalars(
        select(AdminAuditLog)
        .order_by(AdminAuditLog.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    user_ids: set[uuid.UUID] = set()
    for log in logs:
        if log.admin_user_id:
            user_ids.add(log.admin_user_id)
        if log.target_user_id:
            user_ids.add(log.target_user_id)

    users_by_id: dict[uuid.UUID, User] = {}
    if user_ids:
        users = db.scalars(select(User).where(User.id.in_(user_ids))).all()
        users_by_id = {user.id: user for user in users}

    items = [
        AuditLogOut(
            id=log.id,
            action=log.action,
            admin_email=(
                users_by_id[log.admin_user_id].email
                if log.admin_user_id and log.admin_user_id in users_by_id
                else None
            ),
            target_user_email=(
                users_by_id[log.target_user_id].email
                if log.target_user_id and log.target_user_id in users_by_id
                else None
            ),
            metadata_json=log.metadata_json,
            created_at=log.created_at,
        )
        for log in logs
    ]

    return AuditLogListOut(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/usage", response_model=UsageSummaryOut)
def usage_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> UsageSummaryOut:
    del admin
    total_users = db.scalar(select(func.count()).select_from(User)) or 0
    active_users = (
        db.scalar(
            select(func.count()).select_from(User).where(User.status == "active")
        )
        or 0
    )
    suspended_users = (
        db.scalar(
            select(func.count()).select_from(User).where(User.status == "suspended")
        )
        or 0
    )
    admin_users = (
        db.scalar(
            select(func.count()).select_from(User).where(User.role == "admin")
        )
        or 0
    )
    total_resumes = db.scalar(select(func.count()).select_from(Resume)) or 0
    total_resume_versions = (
        db.scalar(select(func.count()).select_from(ResumeVersion)) or 0
    )
    total_pdf_exports = (
        db.scalar(select(func.coalesce(func.sum(UsageLimit.pdf_download_count), 0)))
        or 0
    )
    today_tailor_count = (
        db.scalar(
            select(func.coalesce(func.sum(UsageLimit.tailor_count), 0)).where(
                UsageLimit.date == date.today()
            )
        )
        or 0
    )
    today_pdf_download_count = (
        db.scalar(
            select(func.coalesce(func.sum(UsageLimit.pdf_download_count), 0)).where(
                UsageLimit.date == date.today()
            )
        )
        or 0
    )
    return UsageSummaryOut(
        total_users=total_users,
        active_users=active_users,
        suspended_users=suspended_users,
        admin_users=admin_users,
        total_resumes=total_resumes,
        total_resume_versions=total_resume_versions,
        total_pdf_exports=total_pdf_exports,
        today_tailor_count=today_tailor_count,
        today_pdf_download_count=today_pdf_download_count,
    )
