from datetime import UTC

from beront.shared.domain.values import decimal_text


def label_data(label):
    return {
        "product_id": str(label.product_id) if label.product_id else None,
        "product_name": label.product_name,
        "brand_name": label.brand_name,
        "volume_ml": decimal_text(label.volume_ml) if label.volume_ml is not None else None,
    }


def balance_data(balance, label):
    return {
        **label_data(label),
        "id": str(balance.id),
        "target_id": str(balance.target_id),
        "kind": balance.kind,
        "amount": decimal_text(balance.amount),
        "version": balance.version,
        "unit": "ml" if balance.kind == "decant" else "units",
    }


def movement_data(movement, label=None):
    return {
        **(label_data(label) if label else {}),
        "id": str(movement.id),
        "kind": movement.kind,
        "target_id": str(movement.target_id),
        "delta": decimal_text(movement.delta),
        "balance_after": decimal_text(movement.balance_after),
        "version_after": movement.version_after,
        "reason": movement.reason,
        "actor_id": str(movement.actor_id),
        "operation_id": str(movement.operation_id),
        "created_at": movement.created_at.astimezone(UTC).isoformat(),
    }


def _stock(balance):
    if balance is None:
        return None
    return {"amount": decimal_text(balance.amount), "version": balance.version}


def sheet_data(sheet):
    product = sheet.product
    return {
        "id": str(product.id),
        "name": product.name,
        "slug": product.slug,
        "brand": {"id": str(product.brand_id), "name": product.brand_name},
        "classifications": product.classifications,
        "audience": product.audience,
        "description_es": product.description_es,
        "description_en": product.description_en,
        "accords": product.accords,
        "usages": product.usages,
        "profiles": product.profiles,
        "published": product.published,
        "archived": product.archived,
        "sold_out": product.sold_out,
        "version": product.version,
        "decant_stock": _stock(sheet.decant),
        "variants": [
            {
                "id": str(variant.id),
                "kind": variant.kind,
                "volume_ml": decimal_text(variant.volume_ml),
                "price": decimal_text(variant.price),
                "active": variant.active,
                "sold_out": variant.sold_out,
                "presentation_active": variant.presentation_active,
                "version": variant.version,
                "stock": _stock(sheet.bottles.get(variant.id)),
            }
            for variant in sorted(product.variants, key=lambda v: (v.kind, v.volume_ml))
        ],
        "images": [
            {
                "id": str(image.id),
                "asset_id": str(image.asset_id),
                "url": image.url,
                "position": image.position,
                "alt_es": image.alt_es,
                "alt_en": image.alt_en,
                "version": image.version,
            }
            for image in sorted(product.images, key=lambda i: i.position)
        ],
    }
