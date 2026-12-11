from datetime import date
from typing import Annotated, Literal

from pydantic import Field

from beront.shared.presentation.schemas import DecimalInput, Locale, PageQuery, Schema, Version

Percent = Annotated[DecimalInput, Field(ge=0, le=100)]
Size = Literal["3", "5", "10"]


class CodeBody(Schema):
    code: Annotated[str, Field(min_length=1, max_length=20)]
    locale: Locale = "es"


class CodeCreate(Schema):
    note: Annotated[str, Field(max_length=80, pattern=r"^[^\x00-\x1f\x7f]*$")] = ""
    size_ml: Size
    expires_on: date


class CodeQuery(PageQuery):
    status: Literal["", "unused", "used", "claimed", "expired"] = ""
    q: Annotated[str, Field(max_length=60)] = ""


class OddsQuery(Schema):
    size_ml: Size = "5"


class OddsBody(Schema):
    arabic: Percent
    designer: Percent
    niche: Percent
    version: Version
