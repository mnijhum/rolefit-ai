import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import ResumeVersion, User
from app.schemas.resume_version import (
    ExportPdfResponse,
    PdfDownloadResponse,
    ResumeVersionListItem,
    ResumeVersionOut,
    ResumeVersionUpdate,
)
from app.services.auth_context import get_current_user
from app.services.pdf_service import (
    PdfGenerationError,
    export_resume_version_to_pdf,
    presigned_pdf_url_for_version,
    version_has_pdf,
)
from app.services.s3_service import (
    DEFAULT_PRESIGNED_EXPIRATION,
    S3NotConfiguredError,
    S3PresignError,
    S3UploadError,
)
from app.services.usage_service import check_pdf_limit, increment_pdf_download_count

router = APIRouter(tags=["resume-versions"])


def _get_owned_version(
    db: Session, user: User, version_id: uuid.UUID
) -> ResumeVersion:
    version = db.get(ResumeVersion, version_id)
    if version is None or version.user_id != user.id:
        raise HTTPException(status_code=404, detail="Resume version not found")
    return version


def _version_out(version: ResumeVersion) -> ResumeVersionOut:
    return ResumeVersionOut(
        id=version.id,
        resume_id=version.resume_id,
        job_description_id=version.job_description_id,
        title=version.title,
        status=version.status,
        analysis_json=version.analysis_json,
        resume_json=version.resume_json,
        template_id=version.template_id,
        has_pdf=version_has_pdf(version),
        pdf_url=None,
        created_at=version.created_at,
        updated_at=version.updated_at,
    )


@router.get("", response_model=list[ResumeVersionListItem])
def list_resume_versions(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[ResumeVersionListItem]:
    versions = db.scalars(
        select(ResumeVersion)
        .where(ResumeVersion.user_id == user.id)
        .order_by(ResumeVersion.created_at.desc())
    ).all()

    items = []
    for version in versions:
        match_score = (version.analysis_json or {}).get("match_score")
        items.append(
            ResumeVersionListItem(
                id=version.id,
                title=version.title,
                status=version.status,
                match_score=match_score if isinstance(match_score, int) else None,
                has_pdf=version_has_pdf(version),
                pdf_url=None,
                created_at=version.created_at,
                updated_at=version.updated_at,
            )
        )
    return items


@router.get("/{version_id}", response_model=ResumeVersionOut)
def get_resume_version(
    version_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ResumeVersionOut:
    version = _get_owned_version(db, user, version_id)
    return _version_out(version)


@router.get("/{version_id}/pdf-url", response_model=PdfDownloadResponse)
def get_resume_version_pdf_url(
    version_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> PdfDownloadResponse:
    version = _get_owned_version(db, user, version_id)

    try:
        pdf_url, expires_in = presigned_pdf_url_for_version(version)
    except ValueError:
        raise HTTPException(
            status_code=404,
            detail="PDF has not been exported yet",
        ) from None
    except S3NotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except S3PresignError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return PdfDownloadResponse(
        pdf_url=pdf_url,
        version_id=version.id,
        expires_in=expires_in,
    )


@router.post("/{version_id}/export-pdf", response_model=ExportPdfResponse)
def export_resume_version_pdf(
    version_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ExportPdfResponse:
    version = _get_owned_version(db, user, version_id)

    if not version.resume_json:
        raise HTTPException(
            status_code=422,
            detail="This version has no resume content to export",
        )

    check_pdf_limit(db, user)

    try:
        pdf_url, expires_in = export_resume_version_to_pdf(db, version, user)
    except PdfGenerationError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except S3NotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except S3UploadError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except S3PresignError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    increment_pdf_download_count(db, user)
    db.commit()

    return ExportPdfResponse(
        pdf_url=pdf_url,
        version_id=version.id,
        expires_in=expires_in or DEFAULT_PRESIGNED_EXPIRATION,
    )


@router.patch("/{version_id}", response_model=ResumeVersionOut)
def update_resume_version(
    version_id: uuid.UUID,
    payload: ResumeVersionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ResumeVersionOut:
    version = _get_owned_version(db, user, version_id)
    version.resume_json = payload.resume_json
    db.commit()
    db.refresh(version)
    return _version_out(version)
