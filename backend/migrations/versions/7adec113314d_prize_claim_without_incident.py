"""prize claim without incident"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from beront.shared.infrastructure.sql_migrations import install_functions

revision: str = "7adec113314d"
down_revision: str | None = "1599eff8d623"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

FUNCTIONS = ["bd/prizes/funciones/prizes_code_add.sql", "bd/prizes/funciones/prizes_code_claim.sql"]


def upgrade() -> None:
    op.drop_column("prize_codes", "claim_incident")
    install_functions(op.get_bind(), FUNCTIONS)


def downgrade() -> None:
    op.add_column(
        "prize_codes",
        sa.Column("claim_incident", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_check_constraint(
        "ck_prize_codes_incident_on_claim",
        "prize_codes",
        "claimed_at IS NOT NULL OR NOT claim_incident",
    )
