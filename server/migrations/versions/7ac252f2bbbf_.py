
revision = '7ac252f2bbbf'
down_revision = 'f4f0f89e0047'

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.add_column('user', sa.Column('allow_spoofing', sa.Boolean(), nullable=False, server_default=sa.sql.expression.false()))

def downgrade():
    op.drop_column('user', 'allow_spoofing')
