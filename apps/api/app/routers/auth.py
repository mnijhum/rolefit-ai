from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.internal_auth import verify_internal_api_secret
from app.models import User
from app.schemas.auth import SyncUserRequest, SyncUserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/sync-user", response_model=SyncUserResponse)
def sync_user(
    payload: SyncUserRequest,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_internal_api_secret),
) -> User:
    try:
        user = db.scalar(select(User).where(User.email == payload.email))
        if user is None:
            user = User(
                email=payload.email,
                name=payload.name,
                image_url=payload.image_url,
                provider=payload.provider or "google",
                role="user",
                status="active",
                plan="free",
            )
            db.add(user)
        else:
            if payload.name is not None:
                user.name = payload.name
            if payload.image_url is not None:
                user.image_url = payload.image_url
            if payload.provider is not None:
                user.provider = payload.provider

        db.commit()
        db.refresh(user)
        return user
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail=(
                "Database error during user sync. "
                "Run: docker compose exec api alembic upgrade head"
            ),
        ) from exc
