"""Render resume_json to a polished A4 PDF via Playwright Chromium."""

import io
from datetime import datetime, timezone
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright
from sqlalchemy.orm import Session

from app.models import ResumeVersion, User
from app.services.s3_service import (
    DEFAULT_PRESIGNED_EXPIRATION,
    generate_presigned_download_url,
    upload_fileobj,
)

_TEMPLATES_DIR = Path(__file__).resolve().parent.parent / "templates"

_env = Environment(
    loader=FileSystemLoader(_TEMPLATES_DIR),
    autoescape=select_autoescape(["html"]),
)


class PdfGenerationError(Exception):
    """Raised when HTML-to-PDF conversion fails."""


def resolve_pdf_s3_key(version: ResumeVersion) -> str | None:
    """Return the stored S3 key, or infer one from a legacy pdf_url path."""
    if version.pdf_s3_key:
        return version.pdf_s3_key
    if not version.pdf_url:
        return None
    marker = "/users/"
    idx = version.pdf_url.find(marker)
    if idx >= 0:
        return version.pdf_url[idx + 1 :]
    return None


def version_has_pdf(version: ResumeVersion) -> bool:
    return resolve_pdf_s3_key(version) is not None


def render_resume_html(resume_json: dict) -> str:
    template = _env.get_template("resume_pdf.html")
    return template.render(resume=resume_json)


def generate_pdf_from_html(html: str) -> bytes:
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            try:
                page = browser.new_page()
                page.set_content(html, wait_until="load")
                pdf_bytes = page.pdf(
                    format="A4",
                    print_background=True,
                    prefer_css_page_size=True,
                )
            finally:
                browser.close()
    except PlaywrightError as exc:
        raise PdfGenerationError(
            "PDF generation failed. Make sure Chromium is installed "
            "(playwright install chromium)."
        ) from exc
    return pdf_bytes


def presigned_pdf_url_for_version(version: ResumeVersion) -> tuple[str, int]:
    """Generate a fresh presigned download URL for an exported PDF."""
    object_key = resolve_pdf_s3_key(version)
    if not object_key:
        raise ValueError("PDF has not been exported yet")
    url = generate_presigned_download_url(
        object_key, expiration=DEFAULT_PRESIGNED_EXPIRATION
    )
    return url, DEFAULT_PRESIGNED_EXPIRATION


def export_resume_version_to_pdf(
    db: Session, version: ResumeVersion, user: User
) -> tuple[str, int]:
    """Generate the PDF, upload to private S3, store the key, return presigned URL."""
    html = render_resume_html(version.resume_json or {})
    pdf_bytes = generate_pdf_from_html(html)

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    key = f"users/{user.id}/pdfs/{version.id}/{timestamp}-resume.pdf"
    upload_fileobj(io.BytesIO(pdf_bytes), key, "application/pdf")

    version.pdf_s3_key = key
    version.pdf_url = None
    db.flush()

    return presigned_pdf_url_for_version(version)
