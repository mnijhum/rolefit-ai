import secrets

from fastapi import Header, HTTPException

from app.core.config import settings


async def verify_internal_api_secret(
    x_internal_api_secret: str | None = Header(
        default=None, alias="x-internal-api-secret"
    ),
) -> bool:
    """Require a valid x-internal-api-secret header from the Next.js BFF."""
    if not settings.api_secret:
        raise HTTPException(
            status_code=503,
            detail="API secret is not configured on the server",
        )
    if not x_internal_api_secret:
        raise HTTPException(
            status_code=401,
            detail="Internal API secret required",
        )
    if not secrets.compare_digest(x_internal_api_secret, settings.api_secret):
        raise HTTPException(
            status_code=403,
            detail="Invalid internal API secret",
        )
    return True
