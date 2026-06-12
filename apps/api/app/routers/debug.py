from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db

router = APIRouter(prefix="/api/debug", tags=["debug"])


@router.get("/db-check")
def db_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Verify database connectivity. Available in development only."""
    if not settings.is_development:
        raise HTTPException(status_code=404, detail="Not found")
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="Database connection failed")
    return {"database": "ok"}
