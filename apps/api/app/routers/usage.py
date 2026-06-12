from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import User
from app.schemas.usage import UserUsageOut
from app.services.auth_context import get_current_user
from app.services.usage_service import build_user_usage_out

router = APIRouter(prefix="/api/usage", tags=["usage"])


@router.get("/me", response_model=UserUsageOut)
def my_usage(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserUsageOut:
    return build_user_usage_out(db, user)
