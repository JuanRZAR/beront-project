from datetime import date, datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from beront.shared.infrastructure.modelos.base import Base, now


class PrizeSettingsModel(Base):
    __tablename__ = "prize_settings"
    id: Mapped[int] = mapped_column(primary_key=True, default=1)
    odds_arabic: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    odds_designer: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    odds_niche: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    version: Mapped[int] = mapped_column(default=1)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)
    __table_args__ = (
        CheckConstraint("id = 1", name="singleton"),
        CheckConstraint(
            "odds_arabic BETWEEN 0 AND 100 AND odds_designer BETWEEN 0 AND 100"
            " AND odds_niche BETWEEN 0 AND 100",
            name="odds_range",
        ),
        CheckConstraint("odds_arabic + odds_designer + odds_niche = 100", name="odds_total"),
        CheckConstraint("version > 0", name="settings_version"),
    )


class PrizeCodeModel(Base):
    __tablename__ = "prize_codes"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    code: Mapped[str] = mapped_column(String(13), unique=True)
    note: Mapped[str] = mapped_column(String(80), default="")
    size_ml: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    expires_on: Mapped[date] = mapped_column(Date)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now, index=True)
    created_by: Mapped[UUID] = mapped_column(ForeignKey("administrators.id"))
    spun_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    prize: Mapped[dict | None] = mapped_column(JSONB)
    odds: Mapped[dict | None] = mapped_column(JSONB)
    counts: Mapped[dict | None] = mapped_column(JSONB)
    claimed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    claimed_by: Mapped[UUID | None] = mapped_column(ForeignKey("administrators.id"))
    __table_args__ = (
        CheckConstraint("code ~ '^RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'", name="code_format"),
        CheckConstraint("size_ml IN (3, 5, 10)", name="decant_size"),
        CheckConstraint(
            "(spun_at IS NULL) = (prize IS NULL) AND (prize IS NULL) = (odds IS NULL)"
            " AND (odds IS NULL) = (counts IS NULL)",
            name="spin_snapshot",
        ),
        CheckConstraint(
            "(claimed_at IS NULL) = (claimed_by IS NULL) AND (claimed_at IS NULL OR spun_at IS NOT NULL)",
            name="claim_after_spin",
        ),
    )
