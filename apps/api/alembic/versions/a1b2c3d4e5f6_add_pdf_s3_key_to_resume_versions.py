"""Revision ID: a1b2c3d4e5f6
Revises: f9ced775f0a8
Create Date: 2026-06-12 12:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, None] = "f9ced775f0a8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "resume_versions",
        sa.Column("pdf_s3_key", sa.String(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("resume_versions", "pdf_s3_key")
