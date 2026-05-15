"""Add gender column to competitors

Revision ID: 43cd51218b83
Revises: 42cd51218b82
Create Date: 2026-05-15 13:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '43cd51218b83'
down_revision: Union[str, Sequence[str], None] = '42cd51218b82'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('competitors', sa.Column('gender', sa.String(), nullable=True))


def downgrade() -> None:
    op.drop_column('competitors', 'gender')
