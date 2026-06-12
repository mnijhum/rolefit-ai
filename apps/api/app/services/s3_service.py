"""Upload files to S3-compatible storage (AWS S3, MinIO, R2, ...).

Credentials come from settings only and must never be logged or returned
to clients.
"""

import re
import uuid
from dataclasses import dataclass
from typing import BinaryIO

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import settings

DEFAULT_PRESIGNED_EXPIRATION = 300


class S3NotConfiguredError(Exception):
    """Raised when S3 settings are missing."""


class S3UploadError(Exception):
    """Raised when an upload to S3 fails."""


class S3PresignError(Exception):
    """Raised when a presigned URL cannot be generated."""


@dataclass(frozen=True)
class S3UploadResult:
    object_key: str
    storage_url: str


def _get_client():
    if not (
        settings.s3_access_key_id
        and settings.s3_secret_access_key
        and settings.s3_bucket_name
    ):
        raise S3NotConfiguredError(
            "S3 storage is not configured. Set the S3_* environment variables."
        )
    return boto3.client(
        "s3",
        aws_access_key_id=settings.s3_access_key_id,
        aws_secret_access_key=settings.s3_secret_access_key,
        region_name=settings.s3_region or None,
        endpoint_url=settings.s3_endpoint_url or None,
        config=Config(
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
            s3={
                "addressing_style": "path" if settings.s3_endpoint_url else "auto"
            },
        ),
    )


def _build_storage_url(key: str) -> str:
    if settings.s3_endpoint_url:
        base = settings.s3_endpoint_url.rstrip("/")
        return f"{base}/{settings.s3_bucket_name}/{key}"
    region = settings.s3_region or "us-east-1"
    return f"https://{settings.s3_bucket_name}.s3.{region}.amazonaws.com/{key}"


def generate_file_key(user_id: str, filename: str) -> str:
    """Build a unique, safe object key like resumes/<user_id>/<uuid>_<name>."""
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", filename).strip("._") or "file"
    return f"resumes/{user_id}/{uuid.uuid4().hex}_{safe_name}"


def upload_fileobj(file_obj: BinaryIO, key: str, content_type: str) -> S3UploadResult:
    """Upload a file object and return its key plus the raw storage URL."""
    client = _get_client()
    try:
        client.upload_fileobj(
            file_obj,
            settings.s3_bucket_name,
            key,
            ExtraArgs={"ContentType": content_type},
        )
    except (BotoCoreError, ClientError) as exc:
        raise S3UploadError("Failed to upload file to storage") from exc

    return S3UploadResult(object_key=key, storage_url=_build_storage_url(key))


def generate_presigned_download_url(
    object_key: str,
    expiration: int = DEFAULT_PRESIGNED_EXPIRATION,
) -> str:
    """Return a temporary GET URL for a private PDF object."""
    client = _get_client()
    try:
        return client.generate_presigned_url(
            ClientMethod="get_object",
            Params={
                "Bucket": settings.s3_bucket_name,
                "Key": object_key,
                "ResponseContentType": "application/pdf",
                "ResponseContentDisposition": 'inline; filename="resume.pdf"',
            },
            ExpiresIn=expiration,
        )
    except (BotoCoreError, ClientError) as exc:
        raise S3PresignError(
            "Could not generate a download link for the PDF"
        ) from exc
