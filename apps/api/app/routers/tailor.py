from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import JobDescription, Resume, ResumeVersion, User
from app.schemas.tailor import TailorGenerateRequest, TailorGenerateResponse
from app.services.auth_context import get_current_user
from app.services.openai_service import (
    AIResponseError,
    OpenAINotConfiguredError,
    analyze_resume_gap,
    parse_resume_to_json,
    tailor_resume,
)
from app.services.usage_service import check_tailor_limit, increment_tailor_count

router = APIRouter(tags=["tailor"])


@router.post("/generate", response_model=TailorGenerateResponse)
def generate_tailored_resume(
    payload: TailorGenerateRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TailorGenerateResponse:
    job_description_text = payload.job_description.strip()
    if not job_description_text:
        raise HTTPException(status_code=400, detail="Job description is empty")

    resume = db.get(Resume, payload.resume_id)
    if resume is None or resume.user_id != user.id:
        raise HTTPException(status_code=404, detail="Resume not found")
    if not resume.extracted_text:
        raise HTTPException(
            status_code=422,
            detail="This resume has no extracted text to tailor",
        )

    check_tailor_limit(db, user)

    job_description = JobDescription(
        user_id=user.id,
        title=payload.title,
        company=payload.company,
        description=job_description_text,
    )
    db.add(job_description)
    db.flush()

    try:
        if resume.parsed_json is None:
            resume.parsed_json = parse_resume_to_json(resume.extracted_text)
        analysis = analyze_resume_gap(resume.parsed_json, job_description_text)
        tailored = tailor_resume(resume.parsed_json, job_description_text, analysis)
    except OpenAINotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except AIResponseError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    version = ResumeVersion(
        user_id=user.id,
        resume_id=resume.id,
        job_description_id=job_description.id,
        title=payload.title,
        analysis_json=analysis,
        resume_json=tailored,
        status="draft",
    )
    db.add(version)
    increment_tailor_count(db, user)
    db.commit()
    db.refresh(version)

    match_score = analysis.get("match_score")
    return TailorGenerateResponse(
        version_id=version.id,
        job_description_id=job_description.id,
        match_score=match_score if isinstance(match_score, int) else None,
        analysis_json=analysis,
        resume_json=tailored,
        status=version.status,
    )
