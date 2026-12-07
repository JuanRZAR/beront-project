from datetime import UTC, datetime, timedelta
from decimal import Decimal
from io import BytesIO
from types import SimpleNamespace
from urllib.parse import parse_qs, urlparse
from uuid import uuid4

import pytest
from PIL import Image

from beront.modules.cart.application.build_quote import BuildCartQuote
from beront.modules.cart.domain.entities import CartQuote, QuoteLine
from beront.modules.cart.domain.policies import (
    DECANT_MINIMUM,
    consolidate_items,
    decant_shortfall,
    decant_subtotal,
    ensure_decant_minimum,
)
from beront.modules.cart.infrastructure.whatsapp import WhatsAppLinkBuilder
from beront.modules.catalog.domain.entities import Product, Variant
from beront.modules.catalog.domain.policies import ensure_publishable, ensure_version
from beront.modules.catalog.infrastructure.images import LocalImageStorage
from beront.modules.identity.domain.entities import AdminSession
from beront.modules.identity.domain.policies import session_valid, validate_password
from beront.modules.inventory.application.availability import StockAvailability
from beront.modules.inventory.application.contracts import StockRequirement
from beront.modules.inventory.domain.policies import (
    BottleStockPolicy,
    DecantStockPolicy,
    adjusted_balance,
)
from beront.shared.domain.errors import Conflict, DomainError, NotFound
from beront.shared.domain.values import decimal_text, decimal_value


@pytest.mark.parametrize("value", ["NaN", "Infinity", "0.001", "10000000000", "not-money"])
def test_bad_decimals(value):
    with pytest.raises(ValueError):
        decimal_value(value)


def test_money_is_exact():
    assert decimal_text(decimal_value("0.10") + decimal_value("0.20")) == "0.30"
    assert decimal_value(3) == Decimal("3.00")
    with pytest.raises(ValueError):
        decimal_value("0", positive=True)


def test_cart_duplicates_and_limits():
    identifier = uuid4()
    assert consolidate_items(
        [{"variant_id": identifier, "quantity": 2}, {"variant_id": identifier, "quantity": 3}]
    ) == {identifier: 5}
    for items in (
        [],
        [{"variant_id": identifier, "quantity": 21}],
        [{"variant_id": uuid4(), "quantity": 1} for _ in range(21)],
        [{"variant_id": identifier, "quantity": 11}] * 2,
    ):
        with pytest.raises(DomainError):
            consolidate_items(items)


@pytest.mark.parametrize("quantity", [0, -1, 0.5, True, "2"])
def test_cart_bad_quantities(quantity):
    with pytest.raises(DomainError):
        consolidate_items([{"variant_id": uuid4(), "quantity": quantity}])


@pytest.mark.parametrize(
    "kind,current,delta",
    [
        ("decant", "1", "-2"),
        ("decant", "1", "0"),
        ("decant", "1", "0.001"),
        ("decant", "9999999999", "1"),
        ("full_bottle", "2", "0.5"),
        ("full_bottle", "2147483647", "1"),
        ("decant", "0", "NaN"),
    ],
)
def test_invalid_stock_changes(kind, current, delta):
    with pytest.raises(DomainError):
        adjusted_balance(kind, Decimal(current), Decimal(delta))


def test_stock_strategies():
    assert DecantStockPolicy.required(Decimal("7.50"), 2) == Decimal("15")
    assert BottleStockPolicy.required(Decimal("100"), 2) == Decimal("2")
    assert adjusted_balance("decant", Decimal("20"), Decimal("-10.50")) == Decimal("9.50")


def test_shared_inventory_and_independent_bottles():
    product, first, second, bottle = uuid4(), uuid4(), uuid4(), uuid4()

    class Repository:
        def amounts(self, kind, targets):
            return {product: Decimal("15")} if kind == "decant" else {bottle: Decimal("1")}

    requirements = [
        StockRequirement(product, first, "decant", Decimal("5"), 2),
        StockRequirement(product, second, "decant", Decimal("10"), 1),
        StockRequirement(product, bottle, "full_bottle", Decimal("100"), 1),
    ]
    service = StockAvailability(Repository())
    assert all(service.inspect(requirements).values())
    assert service.inspect(requirements, aggregate=True) == {
        first: False,
        second: False,
        bottle: True,
    }


def test_session_deadlines():
    now = datetime.now(UTC)
    record = AdminSession(uuid4(), uuid4(), "hash", now, now, now + timedelta(hours=8))
    assert session_valid(record, now)
    assert not session_valid(record, now + timedelta(minutes=30))
    record.last_seen_at = now + timedelta(hours=7, minutes=59)
    assert not session_valid(record, now + timedelta(hours=8))
    record.revoked_at = now
    assert not session_valid(record, now)


def test_password_length_and_version():
    validate_password("a sufficiently long password")
    for password in ("short", "x" * 129):
        with pytest.raises(ValueError):
            validate_password(password)
    product = Product(uuid4(), uuid4(), "Test", "test", "unisex", [], published=True)
    with pytest.raises(DomainError):
        ensure_publishable(product)
    product.variants = [Variant(uuid4(), product.id, "decant", Decimal("7.5"), Decimal("3"))]
    ensure_publishable(product)
    ensure_version(product, 1)
    with pytest.raises(Conflict):
        ensure_version(product, 2)


@pytest.mark.parametrize("locale", ["es", "en"])
def test_whatsapp_encoding_and_missing_configuration(locale):
    lines = [
        QuoteLine(
            uuid4(),
            "Casa & prueba",
            "Ámbar / claro",
            "full_bottle",
            Decimal("100"),
            2,
            Decimal("0.10"),
        )
    ]
    link = WhatsAppLinkBuilder("00000000").build(lines, locale)
    parsed = urlparse(link)
    text = parse_qs(parsed.query)["text"][0]
    assert "Ámbar / claro" in text and "USD 0.20" in text
    assert parsed.netloc == "wa.me"
    assert WhatsAppLinkBuilder("").build(lines, locale) is None
    assert CartQuote(lines, link).total == Decimal("0.20")


@pytest.mark.parametrize("locale", ["es", "en"])
def test_whatsapp_separates_products_and_preserves_precise_amounts(locale):
    lines = [
        QuoteLine(
            uuid4(),
            " Casa & prueba ",
            "Ámbar / claro",
            "decant",
            Decimal("7.50"),
            2,
            Decimal("12.35"),
        ),
        QuoteLine(
            uuid4(),
            "Otra casa",
            "Otro perfume",
            "full_bottle",
            Decimal("100.00"),
            1,
            Decimal("120.10"),
        ),
    ]
    link = WhatsAppLinkBuilder("593939237376").build(lines, locale)
    text = parse_qs(urlparse(link).query)["text"][0]
    assert "%0A%0A" in link
    assert "*1. Casa & prueba — Ámbar / claro*\n" in text
    assert "· 7.5 ml\n" in text and "· 100 ml\n" in text
    assert "Subtotal: USD 24.70\n\n*2. Otra casa — Otro perfume*\n" in text
    assert "Subtotal: USD 120.10\n\n*Total: USD 144.80*\n" in text
    assert ("Unit price: USD 12.35" if locale == "en" else "Precio unitario: USD 12.35") in text


def test_decant_minimum_counts_only_decants():
    assert DECANT_MINIMUM == Decimal("15.00")
    lines = [("decant", Decimal("9.55")), ("full_bottle", Decimal("80.00"))]
    assert decant_subtotal(lines) == Decimal("9.55")
    assert decant_shortfall(Decimal("9.55")) == Decimal("5.45")
    assert decant_shortfall(Decimal("15.00")) == Decimal("0.00")
    assert decant_shortfall(Decimal("0.00")) == Decimal("0.00")
    with pytest.raises(DomainError) as error:
        ensure_decant_minimum(Decimal("14.99"))
    assert error.value.code == "DECANT_MINIMUM"
    ensure_decant_minimum(Decimal("15.00"))
    ensure_decant_minimum(decant_subtotal([("full_bottle", Decimal("80.00"))]))


def _selection(kind, price, quantity=1):
    variant = SimpleNamespace(
        id=uuid4(),
        kind=kind,
        volume_ml=Decimal("10.00"),
        price=Decimal(price),
        active=True,
        presentation_active=True,
        sold_out=False,
    )
    product = SimpleNamespace(
        brand_name="Casa", name="Perfume", slug="casa-perfume", images=[], variants=[variant]
    )
    return product, variant, quantity


class _Catalog:
    def __init__(self, selected):
        self.selected = selected

    def quote_selection(self, quantities):
        return self.selected, []


@pytest.mark.parametrize(
    ("selected", "expected_url", "shortfall"),
    [
        ([_selection("decant", "9.55")], None, "5.45"),
        ([_selection("decant", "7.50", 2)], "https://wa.me/1?text=x", "0.00"),
        ([_selection("decant", "5.00"), _selection("full_bottle", "80.00")], None, "10.00"),
        ([_selection("full_bottle", "12.00")], "https://wa.me/1?text=x", "0.00"),
    ],
)
def test_quote_withholds_whatsapp_below_decant_minimum(selected, expected_url, shortfall):
    whatsapp = SimpleNamespace(build=lambda lines, locale: "https://wa.me/1?text=x")
    items = [{"variant_id": str(v.id), "quantity": q} for _, v, q in selected]
    quote = BuildCartQuote(_Catalog(selected), whatsapp).execute(items, "es")
    assert quote.whatsapp_url == expected_url
    assert quote.decant_shortfall == Decimal(shortfall)
    assert quote.configuration_error is None


def test_quote_below_minimum_still_reports_missing_whatsapp():
    whatsapp = SimpleNamespace(build=lambda lines, locale: None)
    selected = [_selection("decant", "3.00")]
    items = [{"variant_id": str(selected[0][1].id), "quantity": 1}]
    quote = BuildCartQuote(_Catalog(selected), whatsapp).execute(items, "es")
    assert quote.whatsapp_url is None
    assert quote.configuration_error == "WHATSAPP_NOT_CONFIGURED"


def test_image_normalization(tmp_path):
    store = LocalImageStorage(tmp_path)
    source = BytesIO()
    Image.new("RGB", (10, 20), "#B8A58A").save(source, "PNG")
    source.seek(0)
    name = store.save(source)
    with Image.open(store.path(name)) as image:
        assert image.format == "WEBP"
        assert not image.getexif()
    store.delete(name)
    assert not store.path(name).exists()
    assert not list(store.staging.iterdir())
    with pytest.raises(NotFound):
        store.path("../secret")
    with pytest.raises(DomainError):
        store.save(BytesIO(b"<svg></svg>"))
    with pytest.raises(DomainError):
        store.save(BytesIO(b"x" * (5 * 1024 * 1024 + 1)))
    animated = BytesIO()
    Image.new("RGB", (2, 2)).save(animated, "GIF")
    animated.seek(0)
    with pytest.raises(DomainError):
        store.save(animated)


def test_image_limit_accepts_phone_photos_and_rejects_larger_images(tmp_path):
    store = LocalImageStorage(tmp_path)
    for size, accepted in (((4032, 3024), True), ((4096, 3072), False)):
        source = BytesIO()
        Image.new("RGB", size, "#B8A58A").save(source, "JPEG")
        source.seek(0)
        if accepted:
            store.save(source)
        else:
            with pytest.raises(DomainError, match="12,5 megapíxeles"):
                store.save(source)


def test_images_are_processed_one_at_a_time(tmp_path, monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Lock
    from time import sleep

    from beront.modules.catalog.infrastructure import images

    active, peak, guard = 0, 0, Lock()
    original = images.ImageOps.exif_transpose

    def slow_transpose(image):
        nonlocal active, peak
        with guard:
            active += 1
            peak = max(peak, active)
        sleep(0.05)
        with guard:
            active -= 1
        return original(image)

    monkeypatch.setattr(images.ImageOps, "exif_transpose", slow_transpose)
    store = LocalImageStorage(tmp_path)

    def upload(_):
        source = BytesIO()
        Image.new("RGB", (40, 30), "#B8A58A").save(source, "PNG")
        source.seek(0)
        return store.save(source)

    with ThreadPoolExecutor(max_workers=4) as pool:
        assert len(set(pool.map(upload, range(8)))) == 8
    assert peak == 1


@pytest.mark.parametrize("palette", [False, True])
def test_image_normalization_preserves_transparency_and_pixels(tmp_path, palette):
    store = LocalImageStorage(tmp_path)
    original = Image.new("RGBA", (6, 4), (31, 85, 162, 0))
    original.putpixel((2, 1), (192, 163, 98, 127))
    original.putpixel((3, 2), (112, 44, 7, 255))
    source = BytesIO()
    if palette:
        original = original.convert("P", palette=Image.Palette.ADAPTIVE)
    original.save(source, "PNG")
    expected = Image.open(BytesIO(source.getvalue())).convert("RGBA").tobytes()
    source.seek(0)
    filename = store.save(source)
    with Image.open(store.path(filename)) as image:
        assert image.format == "WEBP"
        assert image.convert("RGBA").tobytes() == expected


def bottle_photo(size=(400, 600), background="white", fmt="PNG"):
    image = Image.new("RGB", size, background)
    width, height = size
    image.paste("#2E4A7A", (width // 3, height // 4, 2 * width // 3, 9 * height // 10))
    image.paste("#C9C9C9", (5 * width // 12, height // 8, 7 * width // 12, height // 4))
    source = BytesIO()
    image.save(source, fmt)
    source.seek(0)
    return source


@pytest.mark.parametrize("fmt", ["PNG", "JPEG"])
def test_opaque_bottle_photo_keeps_its_background(tmp_path, fmt):
    store = LocalImageStorage(tmp_path)
    with Image.open(store.path(store.save(bottle_photo(fmt=fmt), bottle=True))) as image:
        assert image.size == (400, 600) and image.mode == "RGB"
        assert all(value > 240 for value in image.getpixel((0, 0)))


def test_bottle_photo_is_scaled_to_standard_height_without_upscaling(tmp_path):
    store = LocalImageStorage(tmp_path)
    with Image.open(store.path(store.save(bottle_photo((1600, 3000)), bottle=True))) as image:
        assert image.size == (640, 1200)
    with Image.open(store.path(store.save(bottle_photo((200, 300)), bottle=True))) as image:
        assert image.size == (200, 300)


def test_transparent_bottle_keeps_its_pixels_and_is_trimmed(tmp_path):
    store = LocalImageStorage(tmp_path)
    original = Image.new("RGBA", (20, 30), (0, 0, 0, 0))
    original.paste((112, 44, 7, 255), (5, 4, 15, 26))
    original.putpixel((5, 3), (192, 163, 98, 127))
    source = BytesIO()
    original.save(source, "PNG")
    source.seek(0)
    with Image.open(store.path(store.save(source, bottle=True))) as image:
        assert image.size == (10, 23)
        assert image.convert("RGBA").tobytes() == original.crop((5, 3, 15, 26)).tobytes()


def test_tall_transparent_bottle_is_trimmed_then_scaled(tmp_path):
    store = LocalImageStorage(tmp_path)
    original = Image.new("RGBA", (900, 3000), (0, 0, 0, 0))
    original.paste((112, 44, 7, 255), (300, 200, 600, 2600))
    source = BytesIO()
    original.save(source, "PNG")
    source.seek(0)
    with Image.open(store.path(store.save(source, bottle=True))) as image:
        assert image.size == (150, 1200)


def test_fully_transparent_photo_is_rejected(tmp_path):
    store = LocalImageStorage(tmp_path)
    empty = BytesIO()
    Image.new("RGBA", (40, 40), (0, 0, 0, 0)).save(empty, "PNG")
    empty.seek(0)
    with pytest.raises(DomainError, match="transparente"):
        store.save(empty, bottle=True)
    assert not list(store.staging.iterdir())


def test_receipts_and_imports_are_not_cut_out(tmp_path):
    store = LocalImageStorage(tmp_path)
    with Image.open(store.path(store.save(bottle_photo()))) as image:
        assert image.size == (400, 600) and image.mode == "RGB"
