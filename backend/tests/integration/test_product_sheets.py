import io
from decimal import Decimal
from uuid import uuid4

from PIL import Image

ROOT = "/api/v1/admin/inventory/products"


def bottle_upload(client, auth, color="#426789"):
    image = Image.new("RGB", (60, 120), "white")
    image.paste(color, (20, 10, 40, 110))
    buffer = io.BytesIO()
    image.save(buffer, "PNG")
    buffer.seek(0)
    response = client.post(
        "/api/v1/admin/media",
        data={"name": "Frasco", "file": (buffer, "frasco.png")},
        headers=auth,
    )
    assert response.status_code in {200, 201}, response.json
    return response.json["data"]["id"]


def sheet_of(client, product_id):
    rows = client.get(ROOT).json["data"]
    return next(row for row in rows if row["id"] == str(product_id))


def save(client, auth, sheet, **changes):
    body = {"operation_id": str(uuid4()), "product_version": sheet["version"], **changes}
    return client.put(ROOT + "/" + sheet["id"], json=body, headers=auth)


def test_listing_includes_stock_versions_variants_and_drafts(client, auth, sample):
    product, variants = sample
    sheet = sheet_of(client, product.id)
    assert sheet["decant_stock"] == {"amount": "20.00", "version": 2}
    bottle = next(v for v in sheet["variants"] if v["kind"] == "full_bottle")
    assert bottle["stock"]["amount"] == "2.00" and bottle["id"] == str(variants[2].id)
    assert all(v["stock"] is None for v in sheet["variants"] if v["kind"] == "decant")
    assert sheet["published"] is True and sheet["brand"]["name"] == "Casa de prueba"
    assert client.get(ROOT).status_code == 200
    assert client.application.test_client().get(ROOT).status_code == 401


def test_save_applies_everything_in_one_transaction(app, client, auth, sample):
    product, variants = sample
    sheet = sheet_of(client, product.id)
    decant5, decant10, bottle = sheet["variants"][0], sheet["variants"][1], sheet["variants"][2]
    asset = bottle_upload(client, auth)
    response = save(
        client,
        auth,
        sheet,
        reason="Reposición",
        stock={
            "decant": {"amount": "45.50", "version": 2},
            "bottles": [{"variant_id": bottle["id"], "amount": "3", "version": 2}],
        },
        variants=[
            {"id": decant5["id"], "version": decant5["version"], "price": "13.10"},
            {"id": decant10["id"], "version": decant10["version"], "status": "off"},
        ],
        new_variants=[
            {"kind": "decant", "volume_ml": "7.5", "price": "16.00"},
            {"kind": "decant", "volume_ml": "4", "price": "11.00"},
        ],
        images=[{"asset_id": asset, "alt_es": "Frasco", "alt_en": "Bottle"}],
    )
    assert response.status_code == 200, response.json
    data = response.json["data"]
    assert data["decant_stock"]["amount"] == "45.50"
    by_volume = {(v["kind"], v["volume_ml"]): v for v in data["variants"]}
    assert by_volume[("decant", "5.00")]["price"] == "13.10"
    assert by_volume[("decant", "10.00")]["active"] is False
    assert by_volume[("decant", "7.50")]["active"] and by_volume[("decant", "4.00")]["active"]
    assert by_volume[("full_bottle", "100.00")]["stock"]["amount"] == "3.00"
    assert [image["asset_id"] for image in data["images"]] == [asset]
    presentations = client.get("/api/v1/admin/catalog-options/presentations", headers=auth).json[
        "data"
    ]
    assert any(p["kind"] == "decant" and p["volume_ml"] == "4.00" for p in presentations)
    moves = client.get("/api/v1/admin/inventory/movements?page_size=48").json["data"]
    assert sum(1 for move in moves if move["reason"] == "Reposición") == 2


def test_failure_rolls_back_every_change(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    decant5 = sheet["variants"][0]
    response = save(
        client,
        auth,
        sheet,
        reason="Conteo",
        stock={"decant": {"amount": "30", "version": 2}},
        variants=[{"id": decant5["id"], "version": decant5["version"], "price": "99.00"}],
        new_variants=[{"kind": "decant", "volume_ml": "5", "price": "1.00"}],
    )
    assert response.status_code == 409 and response.json["error"]["code"] == "DUPLICATE_VARIANT"
    after = sheet_of(client, product.id)
    assert after["decant_stock"] == sheet["decant_stock"]
    assert after["variants"] == sheet["variants"]


def test_reason_versions_and_idempotent_retry(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    stock = {"decant": {"amount": "25", "version": 2}}
    missing = save(client, auth, sheet, stock=stock)
    assert missing.status_code == 422 and missing.json["error"]["code"] == "REASON_REQUIRED"
    stale = save(client, auth, sheet, reason="x", stock={"decant": {"amount": "25", "version": 1}})
    assert stale.status_code == 409
    operation = str(uuid4())
    body = {"operation_id": operation, "product_version": 2, "reason": "Conteo", "stock": stock}
    first = client.put(ROOT + "/" + sheet["id"], json=body, headers=auth)
    again = client.put(ROOT + "/" + sheet["id"], json=body, headers=auth)
    assert first.status_code == again.status_code == 200
    assert again.json["meta"]["replayed"] is True
    assert again.json["data"]["decant_stock"]["amount"] == "25.00"
    moves = client.get("/api/v1/admin/inventory/movements?page_size=48").json["data"]
    assert sum(1 for move in moves if move["reason"] == "Conteo") == 1


def test_hiding_all_presentations_of_published_product_is_rejected(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    response = save(
        client,
        auth,
        sheet,
        variants=[
            {"id": v["id"], "version": v["version"], "status": "off"} for v in sheet["variants"]
        ],
    )
    assert response.status_code == 422 and response.json["error"]["code"] == "PRODUCT_NOT_READY"


def test_create_draft_with_new_house_and_initial_stock(client, auth, sample, reference_data):
    body = {
        "operation_id": str(uuid4()),
        "new_brand": {"name": "Casa Nueva", "category_id": reference_data["id"]},
        "name": "Bruma",
        "slug": "casa-nueva-bruma",
        "audience": "female",
        "variants": [
            {"kind": "decant", "volume_ml": "5", "price": "9.00"},
            {"kind": "full_bottle", "volume_ml": "100", "price": "80.00"},
        ],
        "decant_amount": "30",
        "bottles": [{"index": 1, "amount": 2}],
    }
    response = client.post(ROOT, json=body, headers=auth)
    assert response.status_code == 201, response.json
    data = response.json["data"]
    assert data["published"] is False and data["brand"]["name"] == "Casa Nueva"
    assert data["classifications"] == ["niche"]
    assert data["decant_stock"]["amount"] == "30.00"
    assert (
        next(v for v in data["variants"] if v["kind"] == "full_bottle")["stock"]["amount"] == "2.00"
    )
    assert client.get("/api/v1/catalog/products/casa-nueva-bruma").status_code == 404
    moves = client.get("/api/v1/admin/inventory/movements?page_size=48").json["data"]
    assert sum(1 for move in moves if move["reason"] == "Existencia inicial") == 2
    duplicate = client.post(ROOT, json={**body, "operation_id": str(uuid4())}, headers=auth)
    assert duplicate.status_code == 409 and duplicate.json["error"]["code"] == "DUPLICATE_BRAND"


def test_create_retry_with_same_operation_returns_the_created_sheet(
    client, auth, sample, reference_data
):
    body = {
        "operation_id": str(uuid4()),
        "brand_id": str(sample[0].brand_id),
        "name": "Reintento",
        "slug": "reintento",
        "audience": "female",
        "variants": [{"kind": "decant", "volume_ml": "5", "price": "9.00"}],
        "decant_amount": "10",
    }
    first = client.post(ROOT, json=body, headers=auth)
    assert first.status_code == 201, first.json
    assert first.json["meta"]["replayed"] is False
    retry = client.post(ROOT, json=body, headers=auth)
    assert retry.status_code == 200, retry.json
    assert retry.json["meta"]["replayed"] is True
    assert retry.json["data"]["id"] == first.json["data"]["id"]
    assert retry.json["data"]["decant_stock"]["amount"] == "10.00"
    names = [row["name"] for row in client.get(ROOT, headers=auth).json["data"]]
    assert names.count("Reintento") == 1


def test_publish_requires_photo_and_presentation(client, auth, sample, reference_data):
    brand = sample[0].brand_id
    base = {
        "brand_id": str(brand),
        "name": "Nuevo",
        "slug": "nuevo",
        "audience": "unisex",
        "publish": True,
    }
    no_photo = client.post(
        ROOT,
        json={
            **base,
            "operation_id": str(uuid4()),
            "variants": [{"kind": "decant", "volume_ml": "5", "price": "9.00"}],
        },
        headers=auth,
    )
    assert no_photo.status_code == 422 and no_photo.json["error"]["code"] == "PHOTO_REQUIRED"
    asset = bottle_upload(client, auth, "#7A2E4A")
    no_variant = client.post(
        ROOT,
        json={**base, "operation_id": str(uuid4()), "images": [{"asset_id": asset}]},
        headers=auth,
    )
    assert no_variant.status_code == 422
    created = client.post(
        ROOT,
        json={
            **base,
            "operation_id": str(uuid4()),
            "variants": [{"kind": "decant", "volume_ml": "5", "price": "9.00"}],
            "images": [{"asset_id": asset, "alt_es": "Nuevo"}],
        },
        headers=auth,
    )
    assert created.status_code == 201, created.json
    assert client.get("/api/v1/catalog/products/nuevo").status_code == 200
    taken = client.post(
        ROOT,
        json={**base, "name": "Otro", "operation_id": str(uuid4()), "images": []},
        headers=auth,
    )
    assert taken.status_code == 409 and taken.json["error"]["code"] == "SLUG_TAKEN"
    same_name = client.post(
        ROOT,
        json={**base, "slug": "nuevo-dos", "operation_id": str(uuid4())},
        headers=auth,
    )
    assert same_name.status_code == 409 and same_name.json["error"]["code"] == "DUPLICATE_PRODUCT"


def test_photos_are_reordered_relabelled_and_removed(client, auth, sample):
    product, _ = sample
    first, second = bottle_upload(client, auth), bottle_upload(client, auth, "#2E7A4A")
    sheet = sheet_of(client, product.id)
    images = [{"asset_id": first, "alt_es": "Uno"}, {"asset_id": second, "alt_es": "Dos"}]
    assert save(client, auth, sheet, images=images).status_code == 200
    swapped = [{"asset_id": second, "alt_es": "Dos nueva"}, {"asset_id": first, "alt_es": "Uno"}]
    data = save(client, auth, sheet_of(client, product.id), images=swapped).json["data"]
    assert [(i["asset_id"], i["position"], i["alt_es"]) for i in data["images"]] == [
        (second, 0, "Dos nueva"),
        (first, 1, "Uno"),
    ]
    data = save(client, auth, sheet_of(client, product.id), images=[swapped[1]]).json["data"]
    assert [i["asset_id"] for i in data["images"]] == [first]
    duplicate = save(client, auth, sheet_of(client, product.id), images=[swapped[1], swapped[1]])
    assert duplicate.json["error"]["code"] == "DUPLICATE_IMAGE"


def test_sheet_rejects_foreign_targets_and_inconsistent_creation(
    app, client, auth, admin, sample, reference_data
):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    foreign = str(uuid4())
    wrong_variant = save(client, auth, sheet, variants=[{"id": foreign, "version": 1}])
    assert wrong_variant.json["error"]["code"] == "INVALID_VARIANT"
    wrong_bottle = save(
        client,
        auth,
        sheet,
        reason="x",
        stock={"bottles": [{"variant_id": foreign, "amount": "1", "version": 1}]},
    )
    assert wrong_bottle.json["error"]["code"] == "INVALID_VARIANT"
    catalog = app.extensions["beront"].catalog
    presentation = next(
        p
        for p in catalog.definitions("presentations", private=True)
        if p["kind"] == "decant" and Decimal(str(p["volume_ml"])) == Decimal("7.5")
    )
    catalog.update_definition(
        "presentations", presentation["id"], {"version": 1, "active": False}, admin.id
    )
    inactive = save(
        client, auth, sheet, new_variants=[{"kind": "decant", "volume_ml": "7.5", "price": "9"}]
    )
    assert inactive.json["error"]["code"] == "PRESENTATION_INACTIVE"
    base = {"brand_id": str(product.brand_id), "audience": "unisex"}
    for extra, code in (
        ({"decant_amount": "5"}, "INVALID_STOCK"),
        (
            {
                "variants": [{"kind": "decant", "volume_ml": "5", "price": "9"}],
                "bottles": [{"index": 0, "amount": 1}],
            },
            "INVALID_STOCK",
        ),
        ({"new_brand": {"name": "Otra", "category_id": reference_data["id"]}}, "VALIDATION_ERROR"),
    ):
        response = client.post(
            ROOT,
            json={
                **base,
                **extra,
                "operation_id": str(uuid4()),
                "name": "X",
                "slug": f"x-{len(extra)}-{code.lower().replace('_', '-')}",
            },
            headers=auth,
        )
        assert response.json["error"]["code"] == code, response.json
    catalog.update_product(product.id, {"version": sheet["version"], "archived": True}, admin.id)
    archived = sheet_of(client, product.id)
    assert archived["archived"] is True
    assert (
        client.put(
            ROOT + "/" + sheet["id"],
            json={"operation_id": str(uuid4()), "product_version": sheet["version"] + 1},
            headers=auth,
        ).status_code
        == 200
    )


def details_of(sheet, **changes):
    return {
        "name": sheet["name"],
        "brand_id": sheet["brand"]["id"],
        "slug": sheet["slug"],
        "audience": sheet["audience"],
        "description_es": sheet["description_es"],
        "description_en": sheet["description_en"],
        "accords": sheet["accords"],
        "usages": sheet["usages"],
        "profiles": sheet["profiles"],
        "published": sheet["published"],
        "archived": sheet["archived"],
        "sold_out": sheet["sold_out"],
        **changes,
    }


def option(client, auth, resource, slug):
    response = client.post(
        "/api/v1/admin/catalog-options/" + resource,
        json={"slug": slug, "name_es": slug, "name_en": slug},
        headers=auth,
    )
    assert response.status_code == 201, response.json


def test_details_are_saved_with_stock_in_one_operation(client, auth, sample):
    product, _ = sample
    option(client, auth, "accords", "amaderado")
    option(client, auth, "usages", "diario")
    sheet = sheet_of(client, product.id)
    response = save(
        client,
        auth,
        sheet,
        reason="Conteo",
        stock={"decant": {"amount": "30", "version": 2}},
        details=details_of(
            sheet,
            name="  Perfume renombrado ",
            slug="perfume-renombrado",
            audience="female",
            description_es="Nueva descripción",
            description_en="New description",
            accords=["amaderado"],
            usages=["diario"],
            sold_out=True,
        ),
    )
    assert response.status_code == 200, response.json
    data = response.json["data"]
    assert data["name"] == "Perfume renombrado" and data["slug"] == "perfume-renombrado"
    assert data["audience"] == "female" and data["description_en"] == "New description"
    assert data["accords"] == ["amaderado"] and data["usages"] == ["diario"]
    assert data["sold_out"] is True and data["published"] is True
    assert data["decant_stock"]["amount"] == "30.00" and data["version"] == sheet["version"] + 1
    public = client.get("/api/v1/catalog/products/perfume-renombrado")
    assert public.status_code == 200 and public.json["data"]["name"] == "Perfume renombrado"
    moves = client.get("/api/v1/admin/inventory/movements?page_size=48").json["data"]
    assert next(m for m in moves if m["reason"] == "Conteo")["product_name"] == (
        "Perfume renombrado"
    )


def test_details_failure_rolls_back_stock_and_validates_uniqueness(
    app, client, auth, admin, sample
):
    product, _ = sample
    catalog = app.extensions["beront"].catalog
    other = catalog.create_product(
        {
            "brand_id": product.brand_id,
            "name": "Otro perfume",
            "slug": "otro-perfume",
            "audience": "male",
        },
        admin.id,
    )
    sheet = sheet_of(client, product.id)
    stock = {"decant": {"amount": "33", "version": 2}}
    for details, status, code in (
        (details_of(sheet, slug=other.slug), 409, "SLUG_TAKEN"),
        (details_of(sheet, name="otro PERFUME"), 409, "DUPLICATE_PRODUCT"),
        (details_of(sheet, accords=["inexistente"]), 422, "INVALID_OPTION"),
        (details_of(sheet, audience="nadie"), 422, "INVALID_AUDIENCE"),
    ):
        response = save(client, auth, sheet, reason="x", stock=stock, details=details)
        assert response.status_code == status and response.json["error"]["code"] == code
    assert sheet_of(client, product.id) == sheet
    for details in (
        details_of(sheet, name=""),
        details_of(sheet, slug="Con Espacios"),
        details_of(sheet, accords=["a", "a"]),
        details_of(sheet, new_brand={"name": "Doble", "category_id": str(uuid4())}),
        {key: value for key, value in details_of(sheet).items() if key != "archived"},
    ):
        response = save(client, auth, sheet, details=details)
        assert response.status_code == 422, response.json
        assert response.json["error"]["code"] == "VALIDATION_ERROR"


def test_archive_restore_as_hidden_and_explicit_publication(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    archived = save(client, auth, sheet, details=details_of(sheet, published=True, archived=True))
    assert archived.status_code == 200, archived.json
    data = archived.json["data"]
    assert data["archived"] is True and data["published"] is False
    assert sheet_of(client, product.id)["archived"] is True
    assert client.get("/api/v1/catalog/products/" + sheet["slug"]).status_code == 404
    restored = save(client, auth, data, details=details_of(data, archived=False))
    data = restored.json["data"]
    assert restored.status_code == 200 and data["archived"] is False and data["published"] is False
    no_photo = save(client, auth, data, details=details_of(data, published=True))
    assert no_photo.json["error"]["code"] == "PHOTO_REQUIRED"
    assert sheet_of(client, product.id)["published"] is False
    asset = bottle_upload(client, auth)
    published = save(
        client,
        auth,
        data,
        details=details_of(data, published=True),
        images=[{"asset_id": asset, "alt_es": "Frasco", "alt_en": "Bottle"}],
    )
    assert published.status_code == 200, published.json
    assert published.json["data"]["published"] is True
    assert client.get("/api/v1/catalog/products/" + sheet["slug"]).status_code == 200


def test_house_edit_and_new_house_from_existing_sheet(client, auth, sample, reference_data):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    brand = next(
        b
        for b in client.get("/api/v1/admin/brands").json["data"]
        if b["id"] == sheet["brand"]["id"]
    )
    house = {
        "id": brand["id"],
        "version": brand["version"],
        "name": "Casa renombrada",
        "category_id": brand["category_id"],
        "active": True,
    }
    mismatch = save(
        client,
        auth,
        sheet,
        details=details_of(
            sheet,
            brand_id=None,
            new_brand={"name": "Nueva", "category_id": reference_data["id"]},
        ),
        house=house,
    )
    assert mismatch.status_code == 422
    assert save(client, auth, sheet, house=house).status_code == 422
    renamed = save(client, auth, sheet, details=details_of(sheet), house=house)
    assert renamed.status_code == 200, renamed.json
    data = renamed.json["data"]
    assert data["brand"]["name"] == "Casa renombrada"
    stale = save(client, auth, data, details=details_of(data), house=house)
    assert stale.status_code == 409 and stale.json["error"]["code"] == "VERSION_CONFLICT"
    moved = save(
        client,
        auth,
        data,
        details=details_of(
            data,
            brand_id=None,
            new_brand={"name": "Casa nueva", "category_id": reference_data["id"]},
        ),
    )
    assert moved.status_code == 200, moved.json
    assert moved.json["data"]["brand"]["name"] == "Casa nueva"
    duplicate = save(
        client,
        auth,
        moved.json["data"],
        details=details_of(
            moved.json["data"],
            brand_id=None,
            new_brand={"name": "casa RENOMBRADA", "category_id": reference_data["id"]},
        ),
    )
    assert duplicate.status_code == 409 and duplicate.json["error"]["code"] == "DUPLICATE_BRAND"


def test_details_require_write_permissions(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    anonymous = client.application.test_client().put(
        ROOT + "/" + sheet["id"],
        json={
            "operation_id": str(uuid4()),
            "product_version": sheet["version"],
            "details": details_of(sheet, name="Intruso"),
        },
    )
    assert anonymous.status_code in {401, 403}
    assert sheet_of(client, product.id)["name"] == sheet["name"]


def test_create_assigns_classification_options(client, auth, sample, reference_data):
    option(client, auth, "profiles", "fresco")
    body = {
        "operation_id": str(uuid4()),
        "brand_id": str(sample[0].brand_id),
        "name": "Clasificado",
        "slug": "clasificado",
        "audience": "unisex",
        "profiles": ["fresco"],
    }
    response = client.post(ROOT, json=body, headers=auth)
    assert response.status_code == 201, response.json
    assert response.json["data"]["profiles"] == ["fresco"]
    invalid = client.post(
        ROOT,
        json={
            **body,
            "operation_id": str(uuid4()),
            "slug": "otro",
            "name": "Otro",
            "usages": ["x"],
        },
        headers=auth,
    )
    assert invalid.status_code == 422 and invalid.json["error"]["code"] == "INVALID_OPTION"
    assert client.get("/api/v1/admin/products?q=Otro").json["meta"]["total"] == 0


def test_publish_with_new_presentation_in_the_same_save(client, auth, sample):
    product, _ = sample
    created = client.post(
        ROOT,
        json={
            "operation_id": str(uuid4()),
            "brand_id": str(product.brand_id),
            "name": "Sin presentaciones",
            "slug": "sin-presentaciones",
            "audience": "unisex",
        },
        headers=auth,
    )
    assert created.status_code == 201, created.json
    draft = created.json["data"]
    asset = bottle_upload(client, auth)
    response = save(
        client,
        auth,
        draft,
        details=details_of(draft, published=True),
        new_variants=[{"kind": "decant", "volume_ml": "5", "price": "9.00"}],
        images=[{"asset_id": asset, "alt_es": "Frasco", "alt_en": "Bottle"}],
    )
    assert response.status_code == 200, response.json
    assert response.json["data"]["published"] is True
    assert client.get("/api/v1/catalog/products/sin-presentaciones").status_code == 200
    data = response.json["data"]
    decant = next(v for v in data["variants"] if v["kind"] == "decant")
    hidden = save(
        client,
        auth,
        data,
        details=details_of(data, published=False),
        variants=[{"id": decant["id"], "version": decant["version"], "status": "off"}],
    )
    assert hidden.status_code == 200, hidden.json
    assert hidden.json["data"]["published"] is False
    alone = save(
        client,
        auth,
        hidden.json["data"],
        details=details_of(hidden.json["data"], published=True),
    )
    assert alone.status_code == 422 and alone.json["error"]["code"] == "PRODUCT_NOT_READY"


def test_replace_every_presentation_of_published_product_in_one_save(client, auth, sample):
    product, _ = sample
    sheet = sheet_of(client, product.id)
    response = save(
        client,
        auth,
        sheet,
        reason="",
        stock={"decant": None, "bottles": []},
        variants=[
            {"id": variant["id"], "version": variant["version"], "status": "off"}
            for variant in sheet["variants"]
        ],
        new_variants=[{"kind": "decant", "volume_ml": "7.5", "price": "16.00"}],
        images=None,
    )
    assert response.status_code == 200, response.json
    active = [v for v in response.json["data"]["variants"] if v["active"]]
    assert [(v["kind"], v["volume_ml"]) for v in active] == [("decant", "7.50")]
    assert response.json["data"]["published"] is True
