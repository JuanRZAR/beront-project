import random
from datetime import date
from decimal import Decimal

import pytest

from beront.modules.prizes.domain.policies import (
    draw,
    effective_odds,
    format_code,
    normalize_code,
    status,
    valid_code,
    validate_expiry,
    validate_odds,
)
from beront.shared.domain.errors import DomainError

ODDS = {"arabic": Decimal("80"), "designer": Decimal("17"), "niche": Decimal("3")}


def test_codes_are_normalized_and_validated():
    assert normalize_code("rul7kq3m9tx") == "RUL-7KQ3-M9TX"
    assert normalize_code(" RUL 7KQ3 m9tx ") == "RUL-7KQ3-M9TX"
    assert normalize_code("7KQ3-M9TX") == "RUL-7KQ3-M9TX"
    assert normalize_code("rulx-ab2c") == "RUL-RULX-AB2C"
    assert normalize_code("RUL-RULX-AB2C") == "RUL-RULX-AB2C"
    assert valid_code("RUL-7KQ3-M9TX")
    assert not valid_code(normalize_code("RUL-12"))
    assert not valid_code("RUL-0OI1-AAAA")
    assert format_code("ABCD2345") == "RUL-ABCD-2345"
    with pytest.raises(ValueError):
        format_code("ABCD0000")


def test_status_follows_claim_spin_and_expiry():
    today = date(2026, 12, 10)
    base = {"claimed_at": None, "spun_at": None, "expires_on": today}
    assert status(base, today) == "unused"
    assert status({**base, "expires_on": date(2026, 12, 9)}, today) == "expired"
    assert status({**base, "spun_at": "x", "expires_on": date(2026, 1, 1)}, today) == "used"
    assert status({**base, "spun_at": "x", "claimed_at": "y"}, today) == "claimed"


def test_odds_and_expiry_validation():
    validate_odds(ODDS)
    with pytest.raises(DomainError) as error:
        validate_odds({**ODDS, "niche": Decimal("2")})
    assert error.value.code == "PRIZE_ODDS_TOTAL"
    with pytest.raises(DomainError):
        validate_odds({"arabic": Decimal("101"), "designer": Decimal("-1"), "niche": Decimal("0")})
    with pytest.raises(DomainError):
        validate_expiry(date(2026, 12, 10), date(2026, 12, 10))
    validate_expiry(date(2026, 12, 11), date(2026, 12, 10))


def test_missing_families_share_their_odds_proportionally():
    counts = {"arabic": 3, "designer": 0, "niche": 2}
    shared = effective_odds(ODDS, counts)
    assert set(shared) == {"arabic", "niche"}
    assert shared["arabic"] + shared["niche"] == Decimal("100")
    assert shared["arabic"] / shared["niche"] == Decimal("80") / Decimal("3")
    assert effective_odds(ODDS, {"arabic": 0, "designer": 0, "niche": 0}) == {}
    only_niche = effective_odds({**ODDS, "niche": Decimal("3")}, {"niche": 4})
    assert only_niche == {"niche": Decimal("100")}
    assert effective_odds({**ODDS, "niche": Decimal("0")}, {"niche": 4}) == {}
    zero = {"arabic": Decimal("100"), "designer": Decimal("0"), "niche": Decimal("0")}
    assert effective_odds(zero, {"arabic": 0, "designer": 2, "niche": 1}) == {}
    assert draw(zero, {"arabic": [], "designer": ["d1"], "niche": ["n1"]}, random.Random(1)) is None


def test_every_eligible_perfume_can_win():
    groups = {
        "arabic": [f"a{index}" for index in range(40)],
        "designer": [f"d{index}" for index in range(56)],
        "niche": [f"n{index}" for index in range(33)],
    }
    rng = random.Random(11)
    won = {draw(ODDS, groups, rng)[1] for _ in range(20_000)}
    assert won == {name for names in groups.values() for name in names}


def test_draw_keeps_the_configured_odds():
    groups = {"arabic": ["a1", "a2"], "designer": ["d1"], "niche": ["n1", "n2", "n3"]}
    rng = random.Random(7)
    totals = {"arabic": 0, "designer": 0, "niche": 0}
    for _ in range(20000):
        family, perfume = draw(ODDS, groups, rng)
        assert perfume in groups[family]
        totals[family] += 1
    assert abs(totals["arabic"] / 20000 - 0.80) < 0.015
    assert abs(totals["designer"] / 20000 - 0.17) < 0.015
    assert abs(totals["niche"] / 20000 - 0.03) < 0.006
    assert draw(ODDS, {"arabic": [], "designer": [], "niche": []}, rng) is None
    assert draw(ODDS, {"arabic": [], "designer": [], "niche": ["n1"]}, rng) == ("niche", "n1")
