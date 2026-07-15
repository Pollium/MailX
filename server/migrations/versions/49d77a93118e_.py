
revision = '49d77a93118e'
down_revision = '423155f8fc15'

from alembic import op
import sqlalchemy as sa

def upgrade():
    with op.batch_alter_table('user') as batch:
        batch.add_column(sa.Column('enabled', sa.Boolean(), nullable=False, server_default=sa.sql.expression.true()))

def downgrade():
    with op.batch_alter_table('user') as batch:
        batch.drop_column('enabled')
