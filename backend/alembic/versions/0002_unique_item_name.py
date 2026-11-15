"""Garante nome único; duplicatas existentes devem ser corrigidas antes do upgrade."""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("items") as batch:
        batch.create_unique_constraint("uq_items_name", ["name"])


def downgrade():
    with op.batch_alter_table("items") as batch:
        batch.drop_constraint("uq_items_name", type_="unique")
