from collections import defaultdict
from decimal import Decimal

from beront.shared.domain.errors import DomainError


def consolidate_items(items):
    quantities = defaultdict(int)
    for item in items:
        quantity = item["quantity"]
        if isinstance(quantity, bool) or not isinstance(quantity, int) or quantity <= 0:
            raise DomainError("INVALID_QUANTITY", "Usa cantidades enteras positivas.")
        quantities[item["variant_id"]] += quantity
    if (
        not quantities
        or len(quantities) > 20
        or any(quantity > 20 for quantity in quantities.values())
    ):
        raise DomainError(
            "CART_LIMIT", "Se permiten 20 presentaciones y hasta 20 unidades por presentación."
        )
    return dict(quantities)


DECANT_MINIMUM = Decimal("15.00")


def decant_subtotal(lines):
    return sum((amount for kind, amount in lines if kind == "decant"), Decimal("0.00"))


def decant_shortfall(subtotal):
    if subtotal <= 0 or subtotal >= DECANT_MINIMUM:
        return Decimal("0.00")
    return DECANT_MINIMUM - subtotal


def ensure_decant_minimum(subtotal):
    if decant_shortfall(subtotal):
        raise DomainError(
            "DECANT_MINIMUM",
            "El pedido mínimo de decants es de USD 15.00 en productos; el envío no cuenta.",
            [{"field": "items", "code": "DECANT_MINIMUM"}],
        )
