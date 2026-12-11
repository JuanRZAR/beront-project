import secrets
from datetime import UTC, date, datetime
from decimal import Decimal
from urllib.parse import quote
from uuid import uuid4
from zoneinfo import ZoneInfo

from beront.modules.prizes.domain.policies import (
    ALPHABET,
    FAMILIES,
    SIZES,
    draw,
    format_code,
    normalize_code,
    status,
    valid_code,
    validate_expiry,
    validate_odds,
    validate_size,
)
from beront.shared.domain.errors import Conflict, DomainError

STORE_ZONE = ZoneInfo("America/Guayaquil")
MESSAGES = {
    "es": "Hola, gané un decant de {brand} {name} en la ruleta de BÉRONT con el código {code}."
    " Quisiera reclamarlo.",
    "en": "Hi, I won a decant of {brand} {name} on the BÉRONT prize wheel with code {code}."
    " I would like to claim it.",
}


def decimal_number(value):
    return value if isinstance(value, Decimal) else Decimal(str(value))


def to_date(value):
    return value if isinstance(value, date) else date.fromisoformat(value)


class PrizeService:
    def __init__(self, uow_factory, whatsapp_number, *, rng=None, now=None):
        self.uow_factory = uow_factory
        self.whatsapp_number = whatsapp_number
        self.rng = rng or secrets.SystemRandom()
        self.now = now or (lambda: datetime.now(UTC))

    def today(self):
        return self.now().astimezone(STORE_ZONE).date()

    # Participantes: perfumes visibles, sin agotado manual y con la presentación de la medida
    # activa. Las existencias no se exigen (decisión del propietario).
    def _participants(self, uow, size=None):
        products, offset = [], 0
        while True:
            batch = uow.catalog.candidates({}, offset=offset, limit=100)
            products.extend(batch)
            if len(batch) < 100:
                break
            offset += len(batch)
        sizes = [size] if size is not None else list(SIZES)
        groups = {family: [] for family in FAMILIES}
        for product in products:
            family = next((name for name in FAMILIES if name in product.classifications), None)
            if family is None or not product.visible or product.sold_out or not product.images:
                continue
            if any(
                variant.kind == "decant"
                and variant.volume_ml in sizes
                and variant.active
                and variant.presentation_active
                and not variant.sold_out
                for variant in product.variants
            ):
                groups[family].append(product)
        for family in FAMILIES:
            groups[family].sort(key=lambda item: (item.brand_name.casefold(), item.name.casefold()))
        return groups

    @staticmethod
    def _perfume(product, family):
        image = min(product.images, key=lambda item: item.position)
        return {
            "product_id": str(product.id),
            "slug": product.slug,
            "brand": product.brand_name,
            "name": product.name,
            "family": family,
            "audience": product.audience,
            "image_url": image.url,
            "description_es": product.description_es,
            "description_en": product.description_en,
        }

    def showcase(self):
        with self.uow_factory() as uow:
            groups = self._participants(uow)
        return [
            {
                key: value
                for key, value in self._perfume(product, family).items()
                if key not in {"product_id", "description_es", "description_en"}
            }
            for family in FAMILIES
            for product in groups[family]
        ]

    def _whatsapp(self, record, locale):
        number = self.whatsapp_number()
        if not number or not record.get("prize"):
            return None
        prize = record["prize"]
        text = MESSAGES[locale].format(
            brand=prize["brand"], name=prize["name"], code=record["code"]
        )
        return "https://wa.me/" + number + "?text=" + quote(text, safe="")

    def _public(self, record, locale, today):
        current = status(self._dated(record), today)
        result = {
            "status": current,
            "code": record["code"],
            "expires_on": str(record["expires_on"]),
        }
        if record.get("prize"):
            prize = record["prize"]
            result["prize"] = {
                "slug": prize["slug"],
                "brand": prize["brand"],
                "name": prize["name"],
                "family": prize["family"],
                "audience": prize["audience"],
                "image_url": prize["image_url"],
                "description": prize.get("description_" + locale, ""),
            }
            result["spun_at"] = record["spun_at"]
            result["claimed_at"] = record["claimed_at"]
            result["whatsapp_url"] = self._whatsapp(record, locale)
        return result

    @staticmethod
    def _dated(record):
        return {**record, "expires_on": to_date(record["expires_on"])}

    def _locate(self, uow, value, *, lock=False):
        code = normalize_code(value)
        if not valid_code(code):
            raise DomainError(
                "INVALID_PRIZE_CODE", "Revisa el código: tiene el formato RUL-XXXX-XXXX."
            )
        record = uow.prizes.find(code, lock=lock)
        if record is None:
            raise DomainError("PRIZE_CODE_NOT_FOUND", "No encontramos ese código.")
        if status(self._dated(record), self.today()) == "expired":
            raise DomainError(
                "PRIZE_CODE_EXPIRED",
                "Este código venció sin usarse.",
                [{"field": "expires_on", "value": str(record["expires_on"])}],
            )
        return record

    def check(self, value, locale):
        with self.uow_factory() as uow:
            record = self._locate(uow, value)
        return self._public(record, locale, self.today())

    def spin(self, value, locale):
        today = self.today()
        with self.uow_factory() as uow:
            record = self._locate(uow, value, lock=True)
            if record["spun_at"] is not None:
                return self._public(record, locale, today)
            settings = uow.prizes.settings()
            odds = {family: decimal_number(settings["odds_" + family]) for family in FAMILIES}
            groups = self._participants(uow, decimal_number(record["size_ml"]))
            chosen = draw(odds, groups, self.rng)
            if chosen is None:
                raise Conflict("PRIZE_UNAVAILABLE", "Por ahora no hay perfumes disponibles.")
            family, product = chosen
            saved = uow.prizes.spin(
                {
                    "id": record["id"],
                    "today": today.isoformat(),
                    "prize": self._perfume(product, family),
                    "odds": {family: str(odds[family]) for family in FAMILIES},
                    "counts": {family: len(groups[family]) for family in FAMILIES},
                }
            )
            if saved is None:
                raise Conflict("PRIZE_CODE_UNAVAILABLE", "Este código ya no se puede usar.")
            uow.commit()
        return self._public(saved, locale, today)

    # Panel
    def _private(self, record, today):
        result = dict(record)
        result["status"] = status(self._dated(record), today)
        return result

    def listing(self, filters):
        today = self.today()
        page, size = filters.get("page", 1), filters.get("page_size", 24)
        with self.uow_factory() as uow:
            data = uow.prizes.listing(
                {
                    "today": today.isoformat(),
                    "status": filters.get("status") or "",
                    "q": filters.get("q") or "",
                    "offset": (page - 1) * size,
                    "limit": size,
                }
            )
        return [self._private(row, today) for row in data["items"]], data["total"], data["stats"]

    def detail(self, identifier):
        today = self.today()
        with self.uow_factory() as uow:
            record = uow.prizes.code(identifier)
        return self._private(record, today)

    def create(self, data, actor_id, request_id=None):
        size = decimal_number(data["size_ml"])
        validate_size(size)
        validate_expiry(data["expires_on"], self.today())
        for _ in range(5):
            code = format_code("".join(secrets.choice(ALPHABET) for _ in range(8)))
            try:
                with self.uow_factory() as uow:
                    result = uow.prizes.add_code(
                        {
                            "id": uuid4(),
                            "code": code,
                            "note": data.get("note", ""),
                            "size_ml": size,
                            "expires_on": data["expires_on"].isoformat(),
                            "created_by": actor_id,
                        }
                    )
                    uow.audit(actor_id, "prizes.code_create", result["id"], request_id)
                    uow.commit()
                    return self._private(result, self.today())
            except Conflict as error:
                if error.code != "DATA_CONFLICT":
                    raise
        raise Conflict("DATA_CONFLICT", "No se pudo generar un código único. Inténtalo de nuevo.")

    def claim(self, identifier, actor_id, request_id=None):
        today = self.today()
        with self.uow_factory() as uow:
            record = uow.prizes.code(identifier)
            if record["spun_at"] is None or record["claimed_at"] is not None:
                raise Conflict(
                    "PRIZE_NOT_CLAIMABLE", "Este premio no se puede marcar como reclamado."
                )
            saved = uow.prizes.claim({"id": identifier, "actor_id": actor_id})
            if saved is None:
                raise Conflict(
                    "PRIZE_NOT_CLAIMABLE", "Este premio no se puede marcar como reclamado."
                )
            uow.audit(actor_id, "prizes.code_claim", identifier, request_id)
            uow.commit()
        return self._private(saved, today)

    def odds(self, size):
        validate_size(size)
        with self.uow_factory() as uow:
            settings = uow.prizes.settings()
            groups = self._participants(uow, size)
        return {
            "odds": {
                family: str(decimal_number(settings["odds_" + family])) for family in FAMILIES
            },
            "version": settings["version"],
            "size_ml": str(size),
            "counts": {family: len(groups[family]) for family in FAMILIES},
        }

    def save_odds(self, data, actor_id, request_id=None):
        odds = {family: data[family] for family in FAMILIES}
        validate_odds(odds)
        with self.uow_factory() as uow:
            result = uow.prizes.save_settings({**odds, "version": data["version"]})
            uow.audit(actor_id, "prizes.odds_update", request_id=request_id)
            uow.commit()
        return {
            "odds": {family: str(decimal_number(result["odds_" + family])) for family in FAMILIES},
            "version": result["version"],
        }
