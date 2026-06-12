from fastapi import APIRouter, Depends

from app.models import User
from app.schemas.auth import CurrentUserOut
from app.services.auth_context import get_current_user

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=CurrentUserOut)
def get_me(user: User = Depends(get_current_user)) -> User:
    return user
