"""Add gender to event_instances, unit to event_templates and event_configs

Revision ID: 42cd51218b82
Revises: 41cd51218b81
Create Date: 2026-05-15 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '42cd51218b82'
down_revision: Union[str, Sequence[str], None] = '41cd51218b81'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('event_instances', sa.Column('gender', sa.String(), nullable=True))
    op.add_column('event_templates', sa.Column('unit', sa.String(), nullable=True))
    op.add_column('event_configs', sa.Column('unit', sa.String(), nullable=True))


def downgrade() -> None:
    op.drop_column('event_configs', 'unit')
    op.drop_column('event_templates', 'unit')
    op.drop_column('event_instances', 'gender')
