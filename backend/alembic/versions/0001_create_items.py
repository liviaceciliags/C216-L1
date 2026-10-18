"""Cria a tabela items.

Revision ID: 0001
Revises: None
"""

import sqlalchemy as sa

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "items",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("description", sa.String(500), nullable=True),
        sa.CheckConstraint(
            "length(trim(name)) BETWEEN 1 AND 100", name="ck_items_name_length"
        ),
        sa.CheckConstraint(
            "description IS NULL OR length(description) <= 500",
            name="ck_items_description_length",
        ),
        sqlite_autoincrement=True,
    )


def downgrade() -> None:
    op.drop_table("items")
