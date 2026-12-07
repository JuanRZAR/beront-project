import hashlib
from dataclasses import dataclass, field
from datetime import UTC, datetime
from decimal import Decimal
from uuid import uuid4, uuid5

from beront.modules.catalog.domain.entities import Brand, Product, ProductImage, Variant
from beront.modules.catalog.domain.policies import ensure_publishable, ensure_version
from beront.modules.inventory.domain.entities import Movement
from beront.modules.inventory.domain.policies import adjusted_balance
from beront.shared.domain.errors import Conflict, DomainError, NotFound
from beront.shared.domain.values import decimal_value

MAX_IMAGES = 5
INITIAL_REASON = "Existencia inicial"
OPTIONS = ("accords", "usages", "profiles")


@dataclass
class ProductSheet:
    product: Product
    decant: object | None = None
    bottles: dict = field(default_factory=dict)


class ProductSheetService:
    """Admin product sheet: catalog, stock and photos saved in a single transaction."""

    def __init__(self, uow_factory):
        self.uow_factory = uow_factory

    def listing(self):
        with self.uow_factory() as uow:
            products, offset = [], 0
            while batch := uow.catalog.candidates({}, private=True, offset=offset, limit=100):
                products.extend(batch)
                offset += len(batch)
                if len(batch) < 100:
                    break
            items, _ = uow.stock.balances(1, 1_000_000, None, "")
            balances = {(balance.kind, balance.target_id): balance for balance, _ in items}
            products.sort(key=lambda p: (p.brand_name.casefold(), p.name.casefold(), str(p.id)))
            return [self._assemble(product, balances) for product in products]

    def save(self, product_id, data, actor_id, request_id=None):
        operation = data["operation_id"]
        with self.uow_factory() as uow:
            product = uow.catalog.product(product_id, lock=True)
            targets = self._stock_targets(product, data["stock"])
            if self._replayed(uow, operation, targets):
                return self._load(uow, product_id), False
            ensure_version(product, data["product_version"])
            was_visible = product.published and not product.archived
            publish_later = False
            if data.get("details") is not None:
                publish_later = self._apply_details(
                    uow, product, data["details"], data.get("house"), actor_id, request_id
                )
            self._add_variants(uow, product, data["new_variants"], actor_id, request_id)
            self._change_variants(uow, product, data["variants"], actor_id, request_id)
            reason = data["reason"].strip()
            pending = []
            for kind, target, stock in targets:
                balance = uow.stock.balance(kind, target, lock=True)
                if balance.version != stock["version"]:
                    raise Conflict()
                if stock["amount"] != balance.amount:
                    pending.append((kind, target, balance, stock["amount"]))
            if pending and not reason:
                raise DomainError("REASON_REQUIRED", "Indica el motivo del ajuste.")
            for kind, target, balance, amount in pending:
                self._move(
                    uow, kind, target, balance, amount, reason, operation, actor_id, request_id
                )
            if data["images"] is not None:
                self._set_images(uow, product, data["images"], actor_id, request_id)
            current = uow.catalog.product(product_id, lock=True)
            if publish_later:
                current.published = True
            ensure_publishable(current)
            if publish_later:
                uow.catalog.save_product(current)
            if current.published and not current.archived and not was_visible:
                if not current.images:
                    raise DomainError("PHOTO_REQUIRED", "Para publicar añade al menos una foto.")
            uow.audit(actor_id, "inventory.sheet_save", product_id, request_id)
            uow.commit()
            return self._load(uow, product_id), True

    def create(self, data, actor_id, request_id=None):
        operation = data["operation_id"]
        product_id = uuid5(operation, "product")
        with self.uow_factory() as uow:
            try:
                return self._load(uow, product_id), False
            except NotFound:
                pass
            brand = self._brand(uow, data, actor_id, request_id)
            name = data["name"].strip()
            self._ensure_unique(uow, brand, name, data["slug"])
            self._ensure_audience(uow, data["audience"])
            category = uow.catalog.definition("categories", brand.category_id)["slug"]
            product = Product(
                id=product_id,
                brand_id=brand.id,
                name=name,
                slug=data["slug"],
                audience=data["audience"],
                classifications=[category],
                description_es=data["description_es"],
                description_en=data["description_en"],
            )
            uow.catalog.add_product(product)
            for resource in OPTIONS:
                uow.catalog.set_options(product.id, resource, data[resource])
            uow.stock.ensure_decants(product.id)
            uow.audit(actor_id, "catalog.product_create", product.id, request_id)
            created = self._add_variants(uow, product, data["variants"], actor_id, request_id)
            if data["decant_amount"] > 0:
                if not any(variant.kind == "decant" for variant in created):
                    raise DomainError("INVALID_STOCK", "Añade un decant para cargar su reserva.")
                balance = uow.stock.balance("decant", product.id, lock=True)
                self._move(
                    uow,
                    "decant",
                    product.id,
                    balance,
                    data["decant_amount"],
                    INITIAL_REASON,
                    operation,
                    actor_id,
                    request_id,
                )
            for bottle in data["bottles"]:
                index = bottle["index"]
                if index >= len(created) or created[index].kind != "full_bottle":
                    raise DomainError(
                        "INVALID_STOCK", "Las unidades deben ser de un perfume completo."
                    )
                if bottle["amount"]:
                    variant = created[index]
                    balance = uow.stock.balance("full_bottle", variant.id, lock=True)
                    self._move(
                        uow,
                        "full_bottle",
                        variant.id,
                        balance,
                        Decimal(bottle["amount"]),
                        INITIAL_REASON,
                        operation,
                        actor_id,
                        request_id,
                    )
            self._set_images(uow, product, data["images"], actor_id, request_id)
            if data["publish"]:
                current = uow.catalog.product(product.id, lock=True)
                if not current.images:
                    raise DomainError("PHOTO_REQUIRED", "Para publicar añade al menos una foto.")
                current.published = True
                ensure_publishable(current)
                uow.catalog.save_product(current)
            uow.commit()
            return self._load(uow, product.id), True

    def _apply_details(self, uow, product, details, house, actor_id, request_id):
        if house is not None:
            self._update_house(uow, house, actor_id, request_id)
        brand = self._brand(uow, details, actor_id, request_id)
        name = details["name"].strip()
        was_archived = product.archived
        self._ensure_unique(uow, brand, name, details["slug"], exclude=product.id)
        if details["audience"] != product.audience:
            self._ensure_audience(uow, details["audience"])
        product.brand_id = brand.id
        product.name = name
        product.slug = details["slug"]
        product.audience = details["audience"]
        product.description_es = details["description_es"]
        product.description_en = details["description_en"]
        product.archived = details["archived"]
        target = details["published"] and not product.archived
        # Publicar al final: las presentaciones nuevas o reactivadas aún no existen aquí.
        publish_later = target and not (product.published and not was_archived)
        product.published = target and not publish_later
        product.sold_out = details["sold_out"]
        uow.catalog.save_product(product)
        for resource in OPTIONS:
            uow.catalog.set_options(product.id, resource, details[resource])
        uow.audit(actor_id, "catalog.product_update", product.id, request_id)
        return publish_later

    @staticmethod
    def _update_house(uow, house, actor_id, request_id):
        brand = uow.catalog.brand(house["id"])
        ensure_version(brand, house["version"])
        name = house["name"].strip()
        if any(
            other.id != brand.id and other.name.casefold() == name.casefold()
            for other in uow.catalog.brands(private=True)
        ):
            raise Conflict("DUPLICATE_BRAND", "Ya existe una casa con ese nombre.")
        uow.catalog.definition("categories", house["category_id"])
        brand.name, brand.category_id, brand.active = name, house["category_id"], house["active"]
        uow.catalog.save_brand(brand)
        uow.audit(actor_id, "catalog.brand_update", brand.id, request_id)

    @staticmethod
    def _ensure_unique(uow, brand, name, slug, exclude=None):
        for existing in uow.catalog.candidates({}, private=True, offset=0, limit=100_000):
            if existing.id == exclude:
                continue
            if existing.slug == slug:
                raise Conflict("SLUG_TAKEN", "Esa dirección ya la usa otro perfume.")
            if existing.brand_id == brand.id and existing.name.casefold() == name.casefold():
                raise Conflict("DUPLICATE_PRODUCT", f"Ya existe {name} de {brand.name}.")

    @staticmethod
    def _ensure_audience(uow, audience):
        if not any(
            row["slug"] == audience and row["active"]
            for row in uow.catalog.definitions("audiences", private=True)
        ):
            raise DomainError("INVALID_AUDIENCE", "Elige un público configurado y activo.")

    @staticmethod
    def _assemble(product, balances):
        return ProductSheet(
            product,
            balances.get(("decant", product.id)),
            {
                variant.id: balances[("full_bottle", variant.id)]
                for variant in product.variants
                if variant.kind == "full_bottle" and ("full_bottle", variant.id) in balances
            },
        )

    def _load(self, uow, product_id):
        product = uow.catalog.product(product_id)
        balances = {("decant", product.id): uow.stock.balance("decant", product.id)}
        for variant in product.variants:
            if variant.kind == "full_bottle":
                balances[("full_bottle", variant.id)] = uow.stock.balance("full_bottle", variant.id)
        return self._assemble(product, balances)

    @staticmethod
    def _stock_targets(product, stock):
        targets = []
        if stock.get("decant") is not None:
            targets.append(("decant", product.id, stock["decant"]))
        bottles = {variant.id for variant in product.variants if variant.kind == "full_bottle"}
        for bottle in stock.get("bottles", []):
            if bottle["variant_id"] not in bottles:
                raise DomainError("INVALID_VARIANT", "La presentación no pertenece a este perfume.")
            targets.append(("full_bottle", bottle["variant_id"], bottle))
        return targets

    @staticmethod
    def _operation_key(operation, kind, target):
        return uuid5(operation, f"{kind}:{target}")

    def _replayed(self, uow, operation, targets):
        return any(
            uow.stock.movement(self._operation_key(operation, kind, target))
            for kind, target, _ in targets
        )

    def _move(self, uow, kind, target, balance, amount, reason, operation, actor_id, request_id):
        delta = amount - balance.amount
        balance.amount = adjusted_balance(kind, balance.amount, delta)
        uow.stock.save_balance(balance)
        movement = Movement(
            id=uuid4(),
            kind=kind,
            target_id=target,
            delta=delta,
            balance_after=balance.amount,
            version_after=balance.version,
            reason=reason,
            actor_id=actor_id,
            operation_id=self._operation_key(operation, kind, target),
            fingerprint=hashlib.sha256(
                f"{kind}|{target}|{delta:.2f}|{reason}|{actor_id}".encode()
            ).hexdigest(),
            created_at=datetime.now(UTC),
        )
        uow.stock.add_movement(movement, balance.id)
        uow.audit(actor_id, "inventory.adjust", movement.id, request_id)

    @staticmethod
    def _change_variants(uow, product, changes, actor_id, request_id):
        variants = {variant.id: variant for variant in product.variants}
        for change in changes:
            variant = variants.get(change["id"])
            if variant is None:
                raise DomainError("INVALID_VARIANT", "La presentación no pertenece a este perfume.")
            ensure_version(variant, change["version"])
            if change.get("price") is not None:
                variant.price = decimal_value(change["price"], positive=True)
            status = change.get("status")
            if status is not None:
                variant.active = status != "off"
                if variant.active:
                    variant.sold_out = status == "soldout"
            uow.catalog.save_variant(variant)
            uow.audit(actor_id, "catalog.variant_update", variant.id, request_id)

    @staticmethod
    def _add_variants(uow, product, items, actor_id, request_id):
        presentations = uow.catalog.definitions("presentations", private=True)
        taken = {(variant.kind, variant.volume_ml) for variant in product.variants}
        created = []
        for item in items:
            volume = decimal_value(item["volume_ml"], positive=True)
            label = format(volume.normalize(), "f")
            if (item["kind"], volume) in taken:
                raise Conflict("DUPLICATE_VARIANT", f"Este perfume ya tiene {label} ml.")
            taken.add((item["kind"], volume))
            match = next(
                (
                    row
                    for row in presentations
                    if row["kind"] == item["kind"] and Decimal(str(row["volume_ml"])) == volume
                ),
                None,
            )
            if match is None:
                name = f"{volume:.2f} ml"
                match = uow.catalog.add_definition(
                    "presentations",
                    {
                        "id": uuid4(),
                        "name_es": name,
                        "name_en": name,
                        "kind": item["kind"],
                        "volume_ml": volume,
                        "active": True,
                    },
                )
                presentations.append(match)
                uow.audit(actor_id, "catalog.presentations_create", match["id"], request_id)
            elif not match["active"]:
                raise DomainError(
                    "PRESENTATION_INACTIVE",
                    f"La medida de {label} ml está desactivada en Configuración → Presentaciones.",
                )
            variant = Variant(
                id=uuid4(),
                product_id=product.id,
                kind=item["kind"],
                volume_ml=volume,
                price=decimal_value(item["price"], positive=True),
            )
            uow.catalog.add_variant(variant)
            if variant.kind == "full_bottle":
                uow.stock.ensure_bottles(variant.id)
            uow.audit(actor_id, "catalog.variant_create", variant.id, request_id)
            created.append(variant)
        return created

    @staticmethod
    def _set_images(uow, product, items, actor_id, request_id):
        if len(items) > MAX_IMAGES:
            raise DomainError("IMAGE_LIMIT", "Se permiten cinco fotografías por perfume.")
        wanted = [item["asset_id"] for item in items]
        if len(set(wanted)) != len(wanted):
            raise DomainError("DUPLICATE_IMAGE", "Esa foto ya está en este perfume.")
        current = {image.asset_id: image for image in uow.catalog.product(product.id).images}
        for asset_id, image in current.items():
            if asset_id not in wanted:
                uow.catalog.delete_image(image.id, image.version)
                uow.audit(actor_id, "catalog.image_delete", image.id, request_id)
        for position, item in enumerate(items):
            image = current.get(item["asset_id"])
            if image is not None:
                if (image.position, image.alt_es, image.alt_en) != (
                    position,
                    item["alt_es"],
                    item["alt_en"],
                ):
                    image.position, image.alt_es, image.alt_en = (
                        position,
                        item["alt_es"],
                        item["alt_en"],
                    )
                    uow.catalog.save_image(image)
                    uow.audit(actor_id, "catalog.image_update", image.id, request_id)
                continue
            asset = uow.media.asset(item["asset_id"])
            if asset.kind != "product":
                raise DomainError("INVALID_ASSET", "Selecciona una fotografía de la biblioteca.")
            image = ProductImage(
                id=uuid4(),
                product_id=product.id,
                filename=asset.filename,
                asset_id=asset.id,
                url=asset.url,
                position=position,
                alt_es=item["alt_es"],
                alt_en=item["alt_en"],
            )
            uow.catalog.add_image(image)
            uow.audit(actor_id, "catalog.image_attach", image.id, request_id)

    @staticmethod
    def _brand(uow, data, actor_id, request_id):
        if (data["brand_id"] is None) == (data["new_brand"] is None):
            raise DomainError("VALIDATION_ERROR", "Elige una casa o crea una nueva.")
        if data["brand_id"] is not None:
            return uow.catalog.brand(data["brand_id"])
        name = data["new_brand"]["name"].strip()
        if any(
            brand.name.casefold() == name.casefold() for brand in uow.catalog.brands(private=True)
        ):
            raise Conflict("DUPLICATE_BRAND", "Ya existe una casa con ese nombre.")
        uow.catalog.definition("categories", data["new_brand"]["category_id"])
        brand = Brand(uuid4(), name, category_id=data["new_brand"]["category_id"])
        uow.catalog.add_brand(brand)
        uow.audit(actor_id, "catalog.brand_create", brand.id, request_id)
        return brand
