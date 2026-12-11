import io
import re
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from uuid import uuid4
from zoneinfo import ZoneInfo

from PIL import Image

ADMIN = "/api/v1/admin/prize-wheel"
PUBLIC = "/api/v1/prize-wheel"


def store_today():
    return datetime.now(ZoneInfo("America/Guayaquil")).date()


def in_two_days():
    return (store_today() + timedelta(days=2)).isoformat()


def photograph(client, auth, product):
    buffer = io.BytesIO()
    Image.new("RGB", (40, 60), "#B8A58A").save(buffer, "PNG")
    buffer.seek(0)
    response = client.post(
        "/api/v1/admin/products/" + str(product.id) + "/images",
        data={"file": (buffer, "frasco.png"), "alt_es": "Frasco"},
        headers=auth,
    )
    assert response.status_code == 201, response.json


def new_code(client, auth, size="5", note="Cliente de prueba"):
    response = client.post(
        ADMIN + "/codes",
        json={"note": note, "size_ml": size, "expires_on": in_two_days()},
        headers=auth,
    )
    assert response.status_code == 201, response.json
    return response.json["data"]


def test_admin_endpoints_require_session_permission_and_csrf(app, client, auth):
    anonymous = app.test_client()
    for method, path in (
        ("get", ADMIN + "/codes"),
        ("post", ADMIN + "/codes"),
        ("get", ADMIN + "/codes/" + str(uuid4())),
        ("post", ADMIN + "/codes/" + str(uuid4()) + "/claim"),
        ("get", ADMIN + "/odds"),
        ("put", ADMIN + "/odds"),
    ):
        expected = 401 if method == "get" else 403
        assert getattr(anonymous, method)(path, json={}).status_code == expected
    payload = {"note": "", "size_ml": "5", "expires_on": in_two_days()}
    assert client.post(ADMIN + "/codes", json=payload).status_code == 403
    assert client.post(ADMIN + "/codes", json=payload, headers=auth).status_code == 201
    session = client.get("/api/v1/auth/session").json["data"]
    assert "prizes:manage" in session["permissions"]


def test_generate_check_spin_and_claim_without_touching_stock(app, client, auth, sample):
    product, _ = sample
    photograph(client, auth, product)
    created = new_code(client, auth)
    assert re.fullmatch(r"RUL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}", created["code"])
    assert created["status"] == "unused" and created["note"] == "Cliente de prueba"
    public = app.test_client()
    typed = created["code"].replace("-", "").lower()
    checked = public.post(PUBLIC + "/check", json={"code": typed})
    assert checked.status_code == 200, checked.json
    assert checked.json["data"] == {
        "status": "unused",
        "code": created["code"],
        "expires_on": in_two_days(),
    }
    spun = public.post(PUBLIC + "/spin", json={"code": created["code"], "locale": "en"})
    assert spun.status_code == 200, spun.json
    data = spun.json["data"]
    assert data["status"] == "used"
    assert data["prize"]["slug"] == "perfume-prueba" and data["prize"]["family"] == "niche"
    assert "size_ml" not in data and "odds" not in data and data["whatsapp_url"] is None
    again = public.post(PUBLIC + "/spin", json={"code": created["code"]}).json["data"]
    assert again["prize"] == data["prize"] | {"description": "Descripción de prueba."}
    assert public.post(PUBLIC + "/check", json={"code": created["code"]}).json["data"][
        "status"
    ] == ("used")
    listing = client.get(ADMIN + "/codes?status=used").json
    assert [row["code"] for row in listing["data"]] == [created["code"]]
    assert listing["meta"]["stats"] == {"unused": 0, "used": 1, "claimed": 0, "expired": 0}
    detail = client.get(ADMIN + "/codes/" + created["id"]).json["data"]
    assert detail["odds"] == {"arabic": "80.00", "designer": "17.00", "niche": "3.00"}
    assert detail["counts"] == {"arabic": 0, "designer": 0, "niche": 1}
    claimed = client.post(ADMIN + "/codes/" + created["id"] + "/claim", headers=auth)
    assert claimed.status_code == 200, claimed.json
    assert claimed.json["data"]["status"] == "claimed"
    assert "claim_incident" not in claimed.json["data"]
    repeat = client.post(ADMIN + "/codes/" + created["id"] + "/claim", headers=auth)
    assert repeat.status_code == 409 and repeat.json["error"]["code"] == "PRIZE_NOT_CLAIMABLE"
    with app.extensions["beront"].uow_factory() as uow:
        assert uow.stock.amounts("decant", [product.id])[product.id] == Decimal("20")


def test_claim_without_stock_only_changes_the_status(app, client, auth, sample, admin):
    product, _ = sample
    photograph(client, auth, product)
    created = new_code(client, auth, size="10")
    assert (
        app.test_client().post(PUBLIC + "/spin", json={"code": created["code"]}).status_code == 200
    )
    services = app.extensions["beront"]
    with services.uow_factory() as uow:
        balance = uow.stock.balance("decant", product.id)
    services.inventory.adjust(
        actor_id=admin.id,
        kind="decant",
        target_id=product.id,
        delta=Decimal("-20"),
        version=balance.version,
        reason="Prueba",
        operation_id=uuid4(),
    )
    claimed = client.post(ADMIN + "/codes/" + created["id"] + "/claim", headers=auth)
    assert claimed.status_code == 200 and claimed.json["data"]["status"] == "claimed"
    with services.uow_factory() as uow:
        assert uow.stock.amounts("decant", [product.id])[product.id] == Decimal("0")


def test_codes_with_invalid_format_unknown_or_expired(app, client, auth):
    public = app.test_client()
    invalid = public.post(PUBLIC + "/check", json={"code": "RUL-12"})
    assert invalid.status_code == 422 and invalid.json["error"]["code"] == "INVALID_PRIZE_CODE"
    unknown = public.post(PUBLIC + "/check", json={"code": "RUL-ZZZZ-9999"})
    assert unknown.status_code == 404 and unknown.json["error"]["code"] == "PRIZE_CODE_NOT_FOUND"
    created = new_code(client, auth)
    service = app.extensions["beront"].prizes
    service.now = lambda: datetime.now(UTC) + timedelta(days=5)
    expired = public.post(PUBLIC + "/spin", json={"code": created["code"]})
    assert expired.status_code == 422 and expired.json["error"]["code"] == "PRIZE_CODE_EXPIRED"
    assert expired.json["error"]["details"] == [{"field": "expires_on", "value": in_two_days()}]
    stats = client.get(ADMIN + "/codes").json["meta"]["stats"]
    assert stats["expired"] == 1
    past = client.post(
        ADMIN + "/codes",
        json={"note": "", "size_ml": "5", "expires_on": store_today().isoformat()},
        headers=auth,
    )
    assert past.status_code == 422
    wrong = client.post(
        ADMIN + "/codes",
        json={"note": "", "size_ml": "7", "expires_on": in_two_days()},
        headers=auth,
    )
    assert wrong.status_code == 422


def test_spin_without_participants_keeps_the_code_unused(app, client, auth, sample):
    created = new_code(client, auth)
    public = app.test_client()
    response = public.post(PUBLIC + "/spin", json={"code": created["code"]})
    assert response.status_code == 409 and response.json["error"]["code"] == "PRIZE_UNAVAILABLE"
    assert public.post(PUBLIC + "/check", json={"code": created["code"]}).json["data"][
        "status"
    ] == ("unused")


def test_showcase_lists_participants_without_sizes(app, client, auth, sample, admin):
    product, _ = sample
    assert client.get(PUBLIC + "/showcase").json["data"] == []
    photograph(client, auth, product)
    rows = client.get(PUBLIC + "/showcase").json["data"]
    assert len(rows) == 1 and rows[0]["slug"] == "perfume-prueba"
    assert set(rows[0]) == {"slug", "brand", "name", "family", "audience", "image_url"}
    services = app.extensions["beront"]
    with services.uow_factory() as uow:
        balance = uow.stock.balance("decant", product.id)
    services.inventory.adjust(
        actor_id=admin.id,
        kind="decant",
        target_id=product.id,
        delta=Decimal("-20"),
        version=balance.version,
        reason="Sin existencias",
        operation_id=uuid4(),
    )
    assert [row["slug"] for row in client.get(PUBLIC + "/showcase").json["data"]] == [
        "perfume-prueba"
    ]
    created = new_code(client, auth)
    spun = app.test_client().post(PUBLIC + "/spin", json={"code": created["code"]})
    assert spun.status_code == 200 and spun.json["data"]["prize"]["slug"] == "perfume-prueba"
    path = "/api/v1/admin/products/" + str(product.id)
    version = client.get(path).json["data"]["version"]
    marked = client.patch(path, json={"version": version, "sold_out": True}, headers=auth)
    assert marked.status_code == 200, marked.json
    assert client.get(PUBLIC + "/showcase").json["data"] == []


def test_odds_are_validated_versioned_and_used_by_the_draw(app, client, auth, sample):
    product, _ = sample
    photograph(client, auth, product)
    odds = client.get(ADMIN + "/odds?size_ml=10").json["data"]
    assert odds == {
        "odds": {"arabic": "80.00", "designer": "17.00", "niche": "3.00"},
        "version": 1,
        "size_ml": "10",
        "counts": {"arabic": 0, "designer": 0, "niche": 1},
    }
    wrong = client.put(
        ADMIN + "/odds",
        json={"arabic": "80", "designer": "10", "niche": "0", "version": 1},
        headers=auth,
    )
    assert wrong.status_code == 422 and wrong.json["error"]["code"] == "PRIZE_ODDS_TOTAL"
    body = {"arabic": "70", "designer": "25", "niche": "5", "version": 1}
    saved = client.put(ADMIN + "/odds", json=body, headers=auth)
    assert saved.status_code == 200
    assert saved.json["data"]["odds"]["niche"] == "5.00"
    assert client.put(ADMIN + "/odds", json=body, headers=auth).status_code == 409
    created = new_code(client, auth)
    app.test_client().post(PUBLIC + "/spin", json={"code": created["code"]})
    detail = client.get(ADMIN + "/codes/" + created["id"]).json["data"]
    assert detail["odds"] == {"arabic": "70.00", "designer": "25.00", "niche": "5.00"}
    only_arabic = {"arabic": "100", "designer": "0", "niche": "0", "version": 2}
    assert client.put(ADMIN + "/odds", json=only_arabic, headers=auth).status_code == 200
    blocked = new_code(client, auth)
    public = app.test_client()
    response = public.post(PUBLIC + "/spin", json={"code": blocked["code"]})
    assert response.status_code == 409 and response.json["error"]["code"] == "PRIZE_UNAVAILABLE"
    checked = public.post(PUBLIC + "/check", json={"code": blocked["code"]})
    assert checked.json["data"]["status"] == "unused"


def test_search_by_reference_and_whatsapp_link(app, client, auth, sample):
    product, _ = sample
    photograph(client, auth, product)
    first = new_code(client, auth, note="Valeria Andrade")
    new_code(client, auth, note="Otro cliente")
    found = client.get(ADMIN + "/codes?q=valeria").json
    assert [row["id"] for row in found["data"]] == [first["id"]] and found["meta"]["total"] == 1
    settings = client.get("/api/v1/admin/settings").json["data"]
    client.put(
        "/api/v1/admin/settings",
        json={
            "whatsapp_number": "593939000000",
            "terms_es": settings["terms_es"] if settings else "Términos",
            "terms_en": settings["terms_en"] if settings else "Terms",
            "version": settings["version"] if settings else 0,
        },
        headers=auth,
    )
    spun = app.test_client().post(PUBLIC + "/spin", json={"code": first["code"]}).json["data"]
    assert spun["whatsapp_url"].startswith("https://wa.me/593939000000?text=")
    assert first["code"] in spun["whatsapp_url"] and "ml" not in spun["whatsapp_url"]
