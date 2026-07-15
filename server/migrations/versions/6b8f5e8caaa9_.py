
revision = '6b8f5e8caaa9'
down_revision = '7ac252f2bbbf'

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.alter_column('token', 'ip',
               existing_type=sa.String(),
               type_=sa.VARCHAR(length=4096),
               existing_nullable=True)

def downgrade():
    pass
