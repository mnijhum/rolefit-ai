from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import admin, auth, debug, resume_versions, resumes, tailor, usage, users

# TODO(prod): Disable or protect /docs when APP_ENV is not development.
app = FastAPI(
    title="RoleFit API",
    version="0.1.0",
    docs_url="/docs" if settings.is_development else None,
    redoc_url="/redoc" if settings.is_development else None,
)

app.add_middleware(
    CORSMiddleware,
    # TODO(prod): In production, FastAPI should not be publicly reachable when using
    # the Next.js BFF proxy. Restrict to the Next.js server or private network only.
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(debug.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(usage.router)
app.include_router(admin.router)
app.include_router(resumes.router, prefix="/api/resumes")
app.include_router(tailor.router, prefix="/api/tailor")
app.include_router(resume_versions.router, prefix="/api/resume-versions")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "rolefit-api"}
