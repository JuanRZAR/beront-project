import re
from decimal import Decimal

from beront.shared.domain.errors import DomainError

FAMILIES = ("arabic", "designer", "niche")
SIZES = (Decimal("3"), Decimal("5"), Decimal("10"))
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
CODE_PATTERN = re.compile(r"^RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$")
STATUSES = ("unused", "used", "claimed", "expired")
TOTAL = Decimal("100")


def normalize_code(value):
    """Accepts lowercase, spaces and missing hyphens; returns RUL-XXXX-XXXX or the cleaned text."""
    raw = re.sub(r"[^A-Z0-9]", "", str(value or "").upper())
    if len(raw) == 11 and raw.startswith("RUL"):
        raw = raw[3:]
    if len(raw) == 8:
        return "RUL-" + raw[:4] + "-" + raw[4:]
    return str(value or "").strip().upper()


def valid_code(code):
    return bool(CODE_PATTERN.match(code))


def format_code(characters):
    if len(characters) != 8 or any(character not in ALPHABET for character in characters):
        raise ValueError("Se requieren 8 caracteres del alfabeto de códigos.")
    return "RUL-" + characters[:4] + "-" + characters[4:]


def validate_size(size):
    if size not in SIZES:
        raise DomainError("INVALID_PRIZE_SIZE", "Elige una medida de 3, 5 o 10 ml.")


def validate_expiry(expires_on, today):
    if expires_on <= today:
        raise DomainError("INVALID_PRIZE_EXPIRY", "Elige una fecha de vencimiento posterior a hoy.")


def validate_odds(odds):
    values = [odds[family] for family in FAMILIES]
    if any(value < 0 or value > TOTAL for value in values):
        raise DomainError("INVALID_PRIZE_ODDS", "Usa porcentajes de 0 a 100.")
    if sum(values, Decimal("0")) != TOTAL:
        raise DomainError("PRIZE_ODDS_TOTAL", "La suma de las probabilidades debe ser 100 %.")


def status(record, today):
    if record["claimed_at"] is not None:
        return "claimed"
    if record["spun_at"] is not None:
        return "used"
    if record["expires_on"] < today:
        return "expired"
    return "unused"


def effective_odds(odds, counts):
    """Odds of families without eligible perfumes are shared proportionally among the rest.

    Families set to 0 % never win; if every family with perfumes is at 0 %, nobody takes part.
    """
    present = {family: odds[family] for family in FAMILIES if counts.get(family, 0) > 0}
    weight = sum((value for value in present.values()), Decimal("0"))
    if weight == 0:
        return {}
    return {family: value * TOTAL / weight for family, value in present.items() if value > 0}


def draw(odds, groups, rng):
    """Picks a family by its effective odds and then a perfume uniformly inside that family.

    `groups` maps each family to its eligible perfumes; `rng` must provide `random()`.
    Returns (family, perfume) or None when nobody takes part.
    """
    weights = effective_odds(odds, {family: len(items) for family, items in groups.items()})
    if not weights:
        return None
    ticket = Decimal(str(rng.random())) * TOTAL
    chosen = None
    for family in FAMILIES:
        if family not in weights:
            continue
        chosen = family
        ticket -= weights[family]
        if ticket < 0:
            break
    members = groups[chosen]
    return chosen, members[int(rng.random() * len(members)) % len(members)]
