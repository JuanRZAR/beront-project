"""prize wheel"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

from beront.shared.infrastructure.sql_migrations import function_sources, install_functions

FUNCTIONS = (
    "prizes_code_add",
    "prizes_code_claim",
    "prizes_code_find",
    "prizes_code_get",
    "prizes_code_list",
    "prizes_code_spin",
    "prizes_settings_get",
    "prizes_settings_save",
)

revision: str = "1599eff8d623"
down_revision: str | None = "699c6eca196d"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "prize_settings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("odds_arabic", sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column("odds_designer", sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column("odds_niche", sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column("version", sa.Integer(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("id = 1", name=op.f("ck_prize_settings_singleton")),
        sa.CheckConstraint(
            "odds_arabic + odds_designer + odds_niche = 100",
            name=op.f("ck_prize_settings_odds_total"),
        ),
        sa.CheckConstraint(
            "odds_arabic BETWEEN 0 AND 100 AND odds_designer BETWEEN 0 AND 100 AND odds_niche BETWEEN 0 AND 100",
            name=op.f("ck_prize_settings_odds_range"),
        ),
        sa.CheckConstraint("version > 0", name=op.f("ck_prize_settings_settings_version")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_prize_settings")),
    )
    op.create_table(
        "prize_codes",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("code", sa.String(length=13), nullable=False),
        sa.Column("note", sa.String(length=80), nullable=False),
        sa.Column("size_ml", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("expires_on", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_by", sa.Uuid(), nullable=False),
        sa.Column("spun_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("prize", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("odds", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("counts", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("claimed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("claimed_by", sa.Uuid(), nullable=True),
        sa.Column("claim_incident", sa.Boolean(), nullable=False),
        sa.CheckConstraint(
            "code ~ '^RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'",
            name=op.f("ck_prize_codes_code_format"),
        ),
        sa.CheckConstraint(
            "(claimed_at IS NULL) = (claimed_by IS NULL) AND (claimed_at IS NULL OR spun_at IS NOT NULL)",
            name=op.f("ck_prize_codes_claim_after_spin"),
        ),
        sa.CheckConstraint(
            "(spun_at IS NULL) = (prize IS NULL) AND (prize IS NULL) = (odds IS NULL) AND (odds IS NULL) = (counts IS NULL)",
            name=op.f("ck_prize_codes_spin_snapshot"),
        ),
        sa.CheckConstraint(
            "claimed_at IS NOT NULL OR NOT claim_incident",
            name=op.f("ck_prize_codes_incident_on_claim"),
        ),
        sa.CheckConstraint("size_ml IN (3, 5, 10)", name=op.f("ck_prize_codes_decant_size")),
        sa.ForeignKeyConstraint(
            ["claimed_by"],
            ["administrators.id"],
            name=op.f("fk_prize_codes_claimed_by_administrators"),
        ),
        sa.ForeignKeyConstraint(
            ["created_by"],
            ["administrators.id"],
            name=op.f("fk_prize_codes_created_by_administrators"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_prize_codes")),
        sa.UniqueConstraint("code", name=op.f("uq_prize_codes_code")),
    )
    op.create_index(op.f("ix_prize_codes_created_at"), "prize_codes", ["created_at"], unique=False)
    op.execute(
        "INSERT INTO prize_settings(id,odds_arabic,odds_designer,odds_niche,version,updated_at)"
        " VALUES(1,80,17,3,1,now())"
    )
    install_functions(
        op.get_bind(), [path for path in function_sources() if path.startswith("bd/prizes/")]
    )


def downgrade() -> None:
    for name in FUNCTIONS:
        op.execute(f"DROP FUNCTION beront_api.{name}(jsonb)")
    op.drop_index(op.f("ix_prize_codes_created_at"), table_name="prize_codes")
    op.drop_table("prize_codes")
    op.drop_table("prize_settings")
