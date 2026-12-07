from flask import Blueprint, current_app, g

from beront.modules.identity.presentation.decorators import require_auth, require_permission
from beront.modules.inventory.presentation.schemas import (
    AdjustmentBody,
    BalanceQuery,
    SheetCreate,
    SheetSave,
)
from beront.modules.inventory.presentation.serializers import (
    balance_data,
    movement_data,
    sheet_data,
)
from beront.shared.presentation.schemas import PageQuery, json_body, query_body


def make_blueprint():
    bp = Blueprint("inventory", __name__, url_prefix="/api/v1/admin/inventory")

    @bp.get("")
    @require_auth
    @require_permission("inventory:read")
    def balances():
        params = query_body(BalanceQuery)
        items, total = current_app.extensions["beront"].inventory.list_balances(**params)
        return {
            "data": [balance_data(*item) for item in items],
            "meta": {"page": params["page"], "page_size": params["page_size"], "total": total},
        }

    @bp.get("/movements")
    @require_auth
    @require_permission("inventory:read")
    def movements():
        params = query_body(PageQuery)
        items, total = current_app.extensions["beront"].inventory.list_movements(**params)
        return {
            "data": [movement_data(*item) for item in items],
            "meta": {**params, "total": total},
        }

    @bp.post("/adjustments")
    @require_auth
    @require_permission("inventory:adjust")
    def adjust():
        data = json_body(AdjustmentBody)
        movement, created = current_app.extensions["beront"].inventory.adjust(
            **data,
            actor_id=g.admin.id,
            request_id=g.request_id,
        )
        return {"data": movement_data(movement)}, 201 if created else 200

    @bp.get("/products")
    @require_auth
    @require_permission("inventory:read")
    @require_permission("catalog:read_private")
    def sheets():
        services = current_app.extensions["beront"]
        return {
            "data": [sheet_data(item) for item in services.sheets.listing()],
            "meta": {"store_requires_stock": services.queries.require_stock},
        }

    @bp.post("/products")
    @require_auth
    @require_permission("catalog:write")
    @require_permission("inventory:adjust")
    def create_sheet():
        sheet, created = current_app.extensions["beront"].sheets.create(
            json_body(SheetCreate), g.admin.id, g.request_id
        )
        return {
            "data": sheet_data(sheet),
            "meta": {"replayed": not created},
        }, 201 if created else 200

    @bp.put("/products/<uuid:identifier>")
    @require_auth
    @require_permission("catalog:write")
    @require_permission("inventory:adjust")
    def save_sheet(identifier):
        sheet, applied = current_app.extensions["beront"].sheets.save(
            identifier, json_body(SheetSave), g.admin.id, g.request_id
        )
        return {"data": sheet_data(sheet), "meta": {"replayed": not applied}}

    return bp
