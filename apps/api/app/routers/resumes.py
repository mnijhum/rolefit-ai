import io

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models import Resume, User
from app.schemas.resume import ResumeUploadOut
from app.services.auth_context import get_current_user
from app.services.resume_parser import (
    SUPPORTED_EXTENSIONS,
    ResumeParseError,
    UnsupportedFileTypeError,
    extract_resume_text,
    get_file_extension,
)
from app.services.s3_service import (
    S3NotConfiguredError,
    S3UploadError,
    generate_file_key,
    upload_fileobj,
)

router = APIRouter(tags=["resumes"])

PREVIEW_LENGTH = 500


@router.post("/upload", response_model=ResumeUploadOut)
async def upload_resume(
    file: UploadFile,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ResumeUploadOut:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    extension = get_file_extension(file.filename)
    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Supported types: "
            f"{', '.join(sorted(SUPPORTED_EXTENSIONS))}.",
        )

    file_bytes = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size is {settings.max_upload_size_mb} MB.",
        )
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    content_type = file.content_type or "application/octet-stream"

    try:
        extracted_text = extract_resume_text(file_bytes, file.filename, content_type)
    except UnsupportedFileTypeError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except ResumeParseError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    if not extracted_text:
        raise HTTPException(
            status_code=422,
            detail="No text could be extracted from the file.",
        )

    key = generate_file_key(str(user.id), file.filename)
    try:
        upload_result = upload_fileobj(io.BytesIO(file_bytes), key, content_type)
    except S3NotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except S3UploadError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    resume = Resume(
        user_id=user.id,
        original_filename=file.filename,
        file_url=upload_result.storage_url,
        file_type=extension,
        extracted_text=extracted_text,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return ResumeUploadOut(
        id=resume.id,
        original_filename=resume.original_filename,
        file_url=upload_result.storage_url,
        file_type=extension,
        extracted_text_preview=extracted_text[:PREVIEW_LENGTH],
    )
