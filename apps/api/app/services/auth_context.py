# TODO(prod): Replace x-user-email with a signed JWT or backend-verified session
# token. The internal API secret ensures only the Next.js BFF can reach these
# routes; JWT would add per-user verification without trusting email headers.
from fastapi import Depends, Header, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.internal_auth import verify_internal_api_secret
from app.models import User


async def get_authenticated_user(
    db: Session = Depends(get_db),
    _: bool = Depends(verify_internal_api_secret),
    x_user_email: str | None = Header(default=None, alias="x-user-email"),
) -> User:
    """Resolve the user from x-user-email without enforcing active status."""
    if not x_user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
    user = db.scalar(select(User).where(User.email == x_user_email))
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def get_current_user(
    user: User = Depends(get_authenticated_user),
) -> User:
    if user.status == "suspended":
        raise HTTPException(status_code=403, detail="Account suspended")
    return user


def require_admin_user(user: User) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


async def get_current_admin_user(
    user: User = Depends(get_current_user),
) -> User:
    return require_admin_user(user)
