import io
import random
from uuid import uuid4

import pytest
from PIL import Image, ImageChops

from beront.modules.catalog.infrastructure.images import scale


def test_public_filters_apply_to_same_variant(client, sample):
    product, variants = sample
    assert client.get("/api/v1/catalog/products?volume_ml=5&max_price=10").json["data"] == []
    response = client.get(
        "/api/v1/catalog/products?kind=decant&volume_ml=5&max_price=13&classification=niche"
    )
    assert response.status_code == 200
    data = response.json["data"][0]
    assert data["price_from"] == "12.50" and len(data["variants"]) == 1
    assert "version" not in data and "sold_out" not in data
    assert "amount" not in str(data)
    assert client.get("/api/v1/catalog/products?q=CASA").json["meta"]["total"] == 1
    assert client.get("/api/v1/catalog/products?q=%25").json["meta"]["total"] == 0
    assert (
        client.get("/api/v1/catalog/products?brand_id=" + str(product.brand_id)).json["meta"][
            "total"
        ]
        == 1
    )
    assert (
        client.get("/api/v1/catalog/products?audience=male&audience=unisex").json["meta"]["total"]
        == 1
    )


@pytest.mark.parametrize(
    "query",
    [
        "unknown=x",
        "max_price=1&min_price=2",
        "min_price=-1",
        "sort=DROP",
        "page=0",
        "page_size=49",
        "q=x&q=y",
        "volume_ml=0",
        "locale=fr",
    ],
)
def test_invalid_catalog_queries(client, query):
    assert client.get("/api/v1/catalog/products?" + query).status_code == 422


def test_public_detail_facets_and_locale(client, sample):
    product, _ = sample
    response = client.get("/api/v1/catalog/products/" + product.slug + "?locale=en")
    assert response.status_code == 200
    assert response.json["data"]["description_locale"] == "es"
    facets = client.get("/api/v1/catalog/facets").json["data"]
    assert facets["volumes_ml"] == ["5.00", "10.00", "100.00"]
    assert facets["brands"][0]["name"] == "Casa de prueba"
    assert client.get("/api/v1/catalog/products/missing").status_code == 404


def test_renaming_updates_catalog_inventory_movements_and_cart(client, auth, sample):
    product, variants = sample
    renamed = "Perfume de prueba renombrado"
    response = client.patch(
        f"/api/v1/admin/products/{product.id}",
        json={"version": product.version, "name": renamed},
        headers=auth,
    )
    assert response.status_code == 200, response.json
    assert response.json["data"]["name"] == renamed
    assert response.json["data"]["slug"] == product.slug
    for kind in ("decant", "full_bottle"):
        rows = client.get(f"/api/v1/catalog/products?kind={kind}").json["data"]
        assert next(row for row in rows if row["id"] == str(product.id))["name"] == renamed
    assert client.get(f"/api/v1/catalog/products/{product.slug}").json["data"]["name"] == renamed
    assert client.get(f"/api/v1/admin/products/{product.id}").json["data"]["name"] == renamed
    sheets = client.get("/api/v1/admin/inventory/products").json["data"]
    assert next(row for row in sheets if row["id"] == str(product.id))["name"] == renamed
    for path in ("/api/v1/admin/inventory", "/api/v1/admin/inventory/movements"):
        rows = client.get(path + "?page_size=48").json["data"]
        matching = [row for row in rows if row["product_id"] == str(product.id)]
        assert matching and all(row["product_name"] == renamed for row in matching)
    quote = client.post(
        "/api/v1/cart/quote",
        json={
            "locale": "es",
            "items": [{"variant_id": str(variant.id), "quantity": 1} for variant in variants],
        },
    )
    assert quote.status_code == 200, quote.json
    assert all(line["product_name"] == renamed for line in quote.json["data"]["items"])


def test_admin_product_workflow_and_versions(app, client, auth, reference_data):
    values = {"name": "Casa CRUD", "category_id": reference_data["id"]}
    response = client.post("/api/v1/admin/brands", json=values, headers=auth)
    assert response.status_code == 201
    brand = response.json["data"]
    assert (
        client.post(
            "/api/v1/admin/brands", json={**values, "name": "casa crud"}, headers=auth
        ).status_code
        == 409
    )
    product = client.post(
        "/api/v1/admin/products",
        json={
            "name": "Prueba CRUD",
            "brand_id": brand["id"],
            "slug": "prueba-crud",
            "audience": "female",
            "description_es": "Descripción.",
        },
        headers=auth,
    ).json["data"]
    path = "/api/v1/admin/products/" + product["id"]
    assert client.get("/api/v1/catalog/products/prueba-crud").status_code == 404
    assert (
        client.patch(path, json={"version": 1, "published": True}, headers=auth).status_code == 422
    )
    variant = client.post(
        path + "/variants",
        json={"kind": "decant", "volume_ml": "7.50", "price": "9.99"},
        headers=auth,
    )
    assert variant.status_code == 201
    variant_id = variant.json["data"]["id"]
    result = client.patch(
        path, json={"version": 1, "published": True, "description_en": "English."}, headers=auth
    )
    assert result.status_code == 200 and result.json["data"]["version"] == 2
    assert client.patch(path, json={"version": 1, "name": "Stale"}, headers=auth).status_code == 409
    assert (
        client.get("/api/v1/catalog/products/prueba-crud?locale=en").json["data"][
            "description_locale"
        ]
        == "en"
    )
    assert (
        client.patch(
            "/api/v1/admin/variants/" + variant_id,
            json={"version": 1, "volume_ml": "8"},
            headers=auth,
        ).status_code
        == 422
    )
    assert (
        client.patch(
            "/api/v1/admin/variants/" + variant_id,
            json={"version": 1, "price": "10.25"},
            headers=auth,
        ).status_code
        == 200
    )
    assert client.get(path).json["data"]["description_en"] == "English."
    assert client.get("/api/v1/admin/products").json["meta"]["total"] == 1
    assert (
        client.patch(path, json={"version": 2, "archived": True}, headers=auth).status_code == 200
    )
    assert client.get("/api/v1/catalog/products/prueba-crud").status_code == 404
    assert client.get("/api/v1/admin/brands").json["data"][0]["id"] == brand["id"]


def test_brand_update_hides_products(client, auth, sample):
    product, _ = sample
    path = "/api/v1/admin/brands/" + str(product.brand_id)
    response = client.patch(
        path, json={"version": 1, "active": False, "name": "Casa editada"}, headers=auth
    )
    assert response.status_code == 200
    assert client.get("/api/v1/catalog/products").json["data"] == []
    assert client.patch(path, json={"version": 1, "active": True}, headers=auth).status_code == 409


def test_out_of_stock_override_and_price_sorting(client, auth, sample):
    product, variants = sample
    path = "/api/v1/admin/products/" + str(product.id)
    assert (
        client.patch(path, json={"version": 2, "sold_out": True}, headers=auth).status_code == 200
    )
    assert client.get("/api/v1/catalog/products?available=true").json["data"] == []
    result = client.get("/api/v1/catalog/products?available=false&sort=price_desc").json["data"]
    assert len(result) == 1 and not result[0]["available"]
    assert (
        client.patch(path, json={"version": 3, "sold_out": False}, headers=auth).status_code == 200
    )
    assert client.get("/api/v1/catalog/products?sort=price_asc").json["data"][0]["available"]
    assert (
        client.patch(
            "/api/v1/admin/variants/" + str(variants[0].id),
            json={"version": 1, "sold_out": True},
            headers=auth,
        ).status_code
        == 200
    )
    result = client.get("/api/v1/catalog/products?kind=decant&available=true").json["data"][0]
    assert result["price_from"] == "20.00"


def test_public_catalog_groups_brands_before_pagination_and_preserves_price_sort(
    app, client, admin, reference_data
):
    from decimal import Decimal

    catalog = app.extensions["beront"].catalog
    expected = []
    for brand_name, models in (
        ("Zeta", (("Alpha", "5"), ("zulu", "25"))),
        ("alpha", (("Zeta", "15"), ("alpha", "35"))),
    ):
        brand = catalog.create_brand(
            {"name": brand_name, "category_id": reference_data["id"]}, admin.id
        )
        for model, price in models:
            product = catalog.create_product(
                {
                    "brand_id": brand.id,
                    "name": model,
                    "slug": f"{brand_name}-{model}".lower(),
                    "audience": "unisex",
                },
                admin.id,
            )
            for kind, volume in (("decant", "5"), ("full_bottle", "100")):
                variant = catalog.create_variant(
                    product.id,
                    {"kind": kind, "volume_ml": Decimal(volume), "price": Decimal(price)},
                    admin.id,
                )
                if kind == "full_bottle":
                    app.extensions["beront"].inventory.adjust(
                        actor_id=admin.id,
                        kind="full_bottle",
                        target_id=variant.id,
                        delta=Decimal("1"),
                        version=1,
                        reason="Unidad de prueba",
                        operation_id=uuid4(),
                    )
            catalog.update_product(product.id, {"version": 1, "published": True}, admin.id)
            expected.append((brand_name, model))
    expected.sort(key=lambda item: (item[0].casefold(), item[1].casefold()))
    for kind in ("decant", "full_bottle"):
        path = "/api/v1/catalog/products?kind=" + kind
        for sort in ("", "&sort=name"):
            rows = client.get(path + sort).json["data"]
            assert [(row["brand"]["name"], row["name"]) for row in rows] == expected
        pages = [client.get(path + f"&page_size=3&page={page}").json for page in (1, 2)]
        assert all(page["meta"]["total"] == 4 for page in pages)
        assert [
            (row["brand"]["name"], row["name"]) for page in pages for row in page["data"]
        ] == expected
        filtered = client.get(path + "&q=alpha").json["data"]
        assert [(row["brand"]["name"], row["name"]) for row in filtered] == expected[:3]
        for sort, prices in (
            ("price_asc", ["5.00", "15.00", "25.00", "35.00"]),
            ("price_desc", ["35.00", "25.00", "15.00", "5.00"]),
        ):
            rows = client.get(path + "&sort=" + sort).json["data"]
            assert [row["price_from"] for row in rows] == prices


def image_payload(color="#426789"):
    buffer = io.BytesIO()
    image = Image.new("RGB", (40, 60), "white")
    image.paste(color, (12, 8, 28, 52))
    image.save(buffer, "PNG")
    buffer.seek(0)
    return buffer


def test_image_upload_visibility_edit_delete(app, client, auth, sample):
    product, _ = sample
    path = "/api/v1/admin/products/" + str(product.id)
    response = client.post(
        path + "/images",
        data={"file": (image_payload(), "../../test.png"), "alt_es": "Fotografía"},
        headers=auth,
    )
    assert response.status_code == 201, response.json
    image = response.json["data"]
    assert ".." not in image["url"]
    assert app.test_client().get(image["url"], buffered=True).status_code == 200
    edited = client.patch(
        "/api/v1/admin/images/" + image["id"],
        json={"version": 1, "alt_en": "Photograph", "position": 1},
        headers=auth,
    )
    assert edited.status_code == 200
    client.patch(path, json={"version": 2, "published": False}, headers=auth)
    assert app.test_client().get(image["url"]).status_code == 404
    assert client.get(image["url"], buffered=True).status_code == 200
    assert (
        client.delete(
            "/api/v1/admin/images/" + image["id"], json={"version": 1}, headers=auth
        ).status_code
        == 409
    )
    assert (
        client.delete(
            "/api/v1/admin/images/" + image["id"], json={"version": 2}, headers=auth
        ).status_code
        == 204
    )
    assert app.test_client().get(image["url"]).status_code == 404
    assert client.get(image["url"], buffered=True).status_code == 200
    assert len(list(app.extensions["beront"].storage.uploads.iterdir())) == 1


def bottle_payload(height=1100):
    rng = random.Random(4)
    image = Image.new("RGBA", (140, height))
    noise = Image.frombytes("RGBA", (20, 110), bytes(rng.randrange(256) for _ in range(8800)))
    image.paste(noise.resize((120, height - 20), Image.BICUBIC), (10, 10))
    buffer = io.BytesIO()
    image.save(buffer, "PNG")
    buffer.seek(0)
    return buffer


def test_photo_preview_is_lossless_lighter_and_follows_visibility(app, client, auth, sample):
    product, _ = sample
    path = "/api/v1/admin/products/" + str(product.id)
    upload = client.post(
        path + "/images", data={"file": (bottle_payload(), "frasco.png")}, headers=auth
    )
    assert upload.status_code == 201, upload.json
    image = upload.json["data"]
    preview_url = image["url"].replace(".webp", "-800.webp")
    public = app.test_client()
    storage = app.extensions["beront"].storage
    before = public.get(image["url"], buffered=True).data
    light = public.get(preview_url, buffered=True)
    assert light.status_code == 200 and light.mimetype == "image/webp"
    assert public.get(image["url"], buffered=True).data == before
    with Image.open(io.BytesIO(before)) as original, Image.open(io.BytesIO(light.data)) as small:
        assert small.height == 800 and small.mode == original.mode
        assert abs(small.width / 800 - original.width / original.height) < 0.002
        expected = scale(original.copy(), 800)
        visible = Image.new("RGBA", small.size, "#0b0b0b")
        wanted = Image.alpha_composite(visible, expected.convert("RGBA"))
        assert (
            ImageChops.difference(
                wanted, Image.alpha_composite(visible, small.convert("RGBA"))
            ).getbbox()
            is None
        )
    assert len(light.data) < len(before)
    created = next(storage.previews.iterdir()).stat().st_mtime_ns
    public.get(preview_url, buffered=True)
    assert next(storage.previews.iterdir()).stat().st_mtime_ns == created
    client.patch(path, json={"version": 2, "published": False}, headers=auth)
    assert public.get(preview_url).status_code == 404
    hidden = client.get(preview_url, buffered=True)
    assert hidden.status_code == 200 and hidden.headers["Cache-Control"] == "private, no-store"
    storage.delete(image["url"].rsplit("/", 1)[1])
    assert not list(storage.previews.iterdir())
    for name in ("a" * 32 + "-400.webp", "a" * 32 + "-800.webp", "../x-800.webp"):
        assert client.get("/media/" + name).status_code == 404


def test_small_photos_and_preview_failures_keep_the_original(
    app, client, auth, sample, monkeypatch
):
    product, _ = sample
    path = "/api/v1/admin/products/" + str(product.id) + "/images"
    public = app.test_client()
    storage = app.extensions["beront"].storage
    small = client.post(path, data={"file": (image_payload(), "x.png")}, headers=auth)
    url = small.json["data"]["url"]
    original = public.get(url, buffered=True).data
    assert public.get(url.replace(".webp", "-800.webp"), buffered=True).data == original
    large = client.post(path, data={"file": (bottle_payload(), "y.png")}, headers=auth)
    url = large.json["data"]["url"]
    monkeypatch.setattr(storage, "previews", storage.uploads / "missing" / "previews")
    response = public.get(url.replace(".webp", "-800.webp"), buffered=True)
    assert response.status_code == 200
    assert response.data == public.get(url, buffered=True).data


def test_public_photos_are_revalidated_and_hidden_at_once(app, client, auth, sample):
    product, _ = sample
    path = "/api/v1/admin/products/" + str(product.id)
    upload = client.post(
        path + "/images", data={"file": (bottle_payload(), "frasco.png")}, headers=auth
    )
    url = upload.json["data"]["url"]
    public = app.test_client()
    for target in (url, url.replace(".webp", "-800.webp")):
        for browser in (public, client):
            first = browser.get(target, buffered=True)
            assert first.headers["Cache-Control"] == "private, no-cache"
            again = browser.get(
                target, headers={"If-None-Match": first.headers["ETag"]}, buffered=True
            )
            assert again.status_code == 304 and not again.data
            assert again.headers["Cache-Control"] == "private, no-cache"
    client.patch(path, json={"version": 2, "published": False}, headers=auth)
    cached = {"If-None-Match": first.headers["ETag"]}
    assert public.get(target, headers=cached).status_code == 404


def test_image_limits_and_invalid_payloads(client, auth, sample):
    product, _ = sample
    path = "/api/v1/admin/products/" + str(product.id) + "/images"
    assert client.post(path, json={}, headers=auth).status_code == 422
    assert (
        client.post(path, data={"other": (image_payload(), "x.png")}, headers=auth).status_code
        == 422
    )
    assert (
        client.post(
            path, data={"file": (io.BytesIO(b"<svg></svg>"), "bad.png")}, headers=auth
        ).status_code
        == 422
    )
    for index in range(5):
        assert (
            client.post(
                path, data={"file": (image_payload((index * 30, 0, 0)), "x.png")}, headers=auth
            ).status_code
            == 201
        )
    assert (
        client.post(path, data={"file": (image_payload(), "x.png")}, headers=auth).status_code
        == 422
    )
    assert client.get("/media/not-a-generated-image").status_code == 404


def test_missing_entities_and_patch_validation(client, auth):
    missing = str(uuid4())
    assert client.get("/api/v1/admin/products/" + missing).status_code == 404
    assert (
        client.patch(
            "/api/v1/admin/products/" + missing, json={"version": 1}, headers=auth
        ).status_code
        == 422
    )
    assert (
        client.patch(
            "/api/v1/admin/products/" + missing, json={"version": 1, "name": None}, headers=auth
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/v1/admin/products",
            json={
                "brand_id": missing,
                "name": "Missing",
                "slug": "missing",
                "audience": "male",
            },
            headers=auth,
        ).status_code
        == 404
    )


def test_image_rollback_removes_file(app, admin, sample, monkeypatch):
    product, _ = sample
    from beront.modules.catalog.infrastructure.repositories import SqlCatalogRepository

    def fail(*args):
        raise RuntimeError("Test failure")

    monkeypatch.setattr(SqlCatalogRepository, "add_image", fail)
    with pytest.raises(RuntimeError):
        app.extensions["beront"].catalog.add_image(product.id, image_payload(), {}, admin.id)
    assert not list(app.extensions["beront"].storage.uploads.iterdir())


def test_facets_fetch_each_definition_once_and_stop_at_the_last_batch(client, sample, monkeypatch):
    from collections import Counter

    from beront.shared.infrastructure.pg_call import PgCall

    calls = Counter()
    original = PgCall.call

    def counted(self, name, payload=None):
        calls[name] += 1
        return original(self, name, payload)

    monkeypatch.setattr(PgCall, "call", counted)
    response = client.get("/api/v1/catalog/facets")
    assert response.status_code == 200
    assert sum(calls.values()) == 8
    assert calls["catalog_candidates"] == 1
    assert calls["inventory_amounts"] == 1
    assert calls["catalog_category_list"] == 1
    assert calls["catalog_audience_list"] == 1
    assert calls["catalog_presentation_list"] == 1
    assert calls["catalog_option_list"] == 3
    data = response.json["data"]
    assert data["classifications"] == [row["slug"] for row in data["definitions"]["categories"]]


def test_large_bottle_photo_upload_is_processed(client, auth, sample):
    product, _ = sample
    image = Image.effect_noise((500, 1500), 40).convert("RGB")
    framed = Image.new("RGB", (900, 1900), "white")
    framed.paste(image, (200, 200))
    buffer = io.BytesIO()
    framed.save(buffer, "JPEG", quality=85)
    # Several 64 KiB read chunks, yet below the size at which the test client spools to disk.
    assert 256 * 1024 < buffer.tell() < 500 * 1024
    buffer.seek(0)
    response = client.post(
        "/api/v1/admin/products/" + str(product.id) + "/images",
        data={"file": (buffer, "large.jpg"), "alt_es": "Frasco"},
        headers=auth,
    )
    assert response.status_code == 201, response.json
    with client.get(response.json["data"]["url"], buffered=True) as photo:
        with Image.open(io.BytesIO(photo.data)) as result:
            assert result.height == 1200 and result.mode == "RGB"
