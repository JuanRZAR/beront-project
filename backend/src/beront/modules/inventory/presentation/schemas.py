from decimal import Decimal
from typing import Annotated, Literal

from pydantic import Field, StrictBool, model_validator

from beront.shared.presentation.schemas import (
    Audience,
    CatalogKey,
    DecimalInput,
    Identifier,
    Kind,
    Name,
    PageQuery,
    PositiveDecimal,
    Schema,
    Version,
)

Slug = Annotated[str, Field(min_length=1, max_length=160, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")]
Alt = Annotated[str, Field(max_length=250)]
StockAmount = Annotated[DecimalInput, Field(ge=0)]
Description = Annotated[str, Field(max_length=5000)]
BrandName = Annotated[str, Field(min_length=1, max_length=100)]
OptionSlugs = Annotated[list[CatalogKey], Field(max_length=20)]


def distinct_options(model):
    for key in ("accords", "usages", "profiles"):
        values = getattr(model, key)
        if len(set(values)) != len(values):
            raise ValueError("No repitas opciones de clasificación.")
    return model


class BalanceQuery(PageQuery):
    kind: Kind | None = None
    q: Annotated[str, Field(max_length=120)] = ""


class AdjustmentBody(Schema):
    kind: Kind
    target_id: Identifier
    delta: DecimalInput
    version: Version
    reason: Annotated[str, Field(min_length=1, max_length=300)]
    operation_id: Identifier


class StockTarget(Schema):
    amount: StockAmount
    version: Version


class BottleTarget(StockTarget):
    variant_id: Identifier


class SheetStock(Schema):
    decant: StockTarget | None = None
    bottles: Annotated[list[BottleTarget], Field(max_length=20)] = []


class VariantChange(Schema):
    id: Identifier
    version: Version
    price: PositiveDecimal | None = None
    status: Literal["sale", "soldout", "off"] | None = None


class NewVariant(Schema):
    kind: Kind
    volume_ml: PositiveDecimal
    price: PositiveDecimal


class SheetImage(Schema):
    asset_id: Identifier
    alt_es: Alt = ""
    alt_en: Alt = ""


class NewBrand(Schema):
    name: BrandName
    category_id: Identifier


class SheetDetails(Schema):
    name: Name
    brand_id: Identifier | None = None
    new_brand: NewBrand | None = None
    slug: Slug
    audience: Audience
    description_es: Description = ""
    description_en: Description = ""
    accords: OptionSlugs = []
    usages: OptionSlugs = []
    profiles: OptionSlugs = []
    published: StrictBool
    archived: StrictBool
    sold_out: StrictBool

    @model_validator(mode="after")
    def consistent(self):
        if (self.brand_id is None) == (self.new_brand is None):
            raise ValueError("Elige una casa o crea una nueva.")
        return distinct_options(self)


class HouseEdit(Schema):
    id: Identifier
    version: Version
    name: BrandName
    category_id: Identifier
    active: StrictBool


class SheetSave(Schema):
    operation_id: Identifier
    product_version: Version
    reason: Annotated[str, Field(max_length=300)] = ""
    stock: SheetStock = SheetStock()
    variants: Annotated[list[VariantChange], Field(max_length=40)] = []
    new_variants: Annotated[list[NewVariant], Field(max_length=20)] = []
    images: Annotated[list[SheetImage], Field(max_length=5)] | None = None
    details: SheetDetails | None = None
    house: HouseEdit | None = None

    @model_validator(mode="after")
    def house_needs_details(self):
        if self.house is not None and (
            self.details is None or self.details.brand_id != self.house.id
        ):
            raise ValueError("La casa editada debe ser la casa elegida para el perfume.")
        return self


class InitialBottle(Schema):
    index: Annotated[int, Field(ge=0, le=19)]
    amount: Annotated[int, Field(ge=0, le=100000)]


class SheetCreate(Schema):
    operation_id: Identifier
    brand_id: Identifier | None = None
    new_brand: NewBrand | None = None
    name: Name
    slug: Slug
    audience: Audience
    description_es: Description = ""
    description_en: Description = ""
    accords: OptionSlugs = []
    usages: OptionSlugs = []
    profiles: OptionSlugs = []
    variants: Annotated[list[NewVariant], Field(max_length=20)] = []
    decant_amount: StockAmount = Decimal("0")
    bottles: Annotated[list[InitialBottle], Field(max_length=20)] = []
    images: Annotated[list[SheetImage], Field(max_length=5)] = []
    publish: StrictBool = False

    @model_validator(mode="after")
    def distinct_options(self):
        return distinct_options(self)
