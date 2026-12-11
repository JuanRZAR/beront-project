from decimal import Decimal

from flask import Blueprint, current_app, g

from beront.modules.identity.presentation.decorators import require_auth, require_permission
from beront.modules.prizes.presentation.schemas import (
    CodeBody,
    CodeCreate,
    CodeQuery,
    OddsBody,
    OddsQuery,
)
from beront.shared.presentation.schemas import json_body, query_body

PUBLIC_LIMIT = "10 per minute;40 per hour"


def service():
    return current_app.extensions["beront"].prizes


def make_blueprint(csrf, limiter):
    bp = Blueprint("prizes", __name__)

    @bp.get("/api/v1/prize-wheel/showcase")
    @limiter.limit("60 per minute")
    def showcase():
        return {"data": service().showcase()}

    @bp.post("/api/v1/prize-wheel/check")
    @csrf.exempt
    @limiter.shared_limit(PUBLIC_LIMIT, scope="prize-wheel-code")
    def check():
        data = json_body(CodeBody)
        return {"data": service().check(data["code"], data["locale"])}

    @bp.post("/api/v1/prize-wheel/spin")
    @csrf.exempt
    @limiter.shared_limit(PUBLIC_LIMIT, scope="prize-wheel-code")
    def spin():
        data = json_body(CodeBody)
        return {"data": service().spin(data["code"], data["locale"])}

    @bp.get("/api/v1/admin/prize-wheel/codes")
    @require_auth
    @require_permission("prizes:manage")
    def codes():
        filters = query_body(CodeQuery)
        items, total, stats = service().listing(filters)
        return {
            "data": items,
            "meta": {
                "page": filters["page"],
                "page_size": filters["page_size"],
                "total": total,
                "stats": stats,
            },
        }

    @bp.post("/api/v1/admin/prize-wheel/codes")
    @require_auth
    @require_permission("prizes:manage")
    def create():
        return {"data": service().create(json_body(CodeCreate), g.admin.id, g.request_id)}, 201

    @bp.get("/api/v1/admin/prize-wheel/codes/<uuid:identifier>")
    @require_auth
    @require_permission("prizes:manage")
    def detail(identifier):
        return {"data": service().detail(identifier)}

    @bp.post("/api/v1/admin/prize-wheel/codes/<uuid:identifier>/claim")
    @require_auth
    @require_permission("prizes:manage")
    def claim(identifier):
        return {"data": service().claim(identifier, g.admin.id, g.request_id)}

    @bp.get("/api/v1/admin/prize-wheel/odds")
    @require_auth
    @require_permission("prizes:manage")
    def odds():
        return {"data": service().odds(Decimal(query_body(OddsQuery)["size_ml"]))}

    @bp.put("/api/v1/admin/prize-wheel/odds")
    @require_auth
    @require_permission("prizes:manage")
    def save_odds():
        return {"data": service().save_odds(json_body(OddsBody), g.admin.id, g.request_id)}

    return bp
