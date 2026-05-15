"""Replace date_of_birth with birth_year on competitors

Revision ID: 44cd51218b84
Revises: 43cd51218b83
Create Date: 2026-05-15 14:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '44cd51218b84'
down_revision: Union[str, Sequence[str], None] = '43cd51218b83'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('competitors', sa.Column('birth_year', sa.Integer(), nullable=True))
    op.execute("UPDATE competitors SET birth_year = CAST(SUBSTRING(date_of_birth FROM 1 FOR 4) AS INTEGER) WHERE date_of_birth IS NOT NULL AND date_of_birth != ''")
    op.drop_column('competitors', 'date_of_birth')


def downgrade() -> None:
    op.add_column('competitors', sa.Column('date_of_birth', sa.String(), nullable=True))
    op.execute("UPDATE competitors SET date_of_birth = CAST(birth_year AS VARCHAR) WHERE birth_year IS NOT NULL")
    op.drop_column('competitors', 'birth_year')
