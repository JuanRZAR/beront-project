from dataclasses import replace

from sqlalchemy.exc import OperationalError

from beront.app import create_app


def test_uniform_errors_headers_and_limits(client):
    assert (
        client.post(
            "/api/v1/cart/quote", data="broken", content_type="application/json"
        ).status_code
        == 400
    )
    assert (
        client.post("/api/v1/cart/quote", data="{}", content_type="text/plain").status_code == 415
    )
    assert (
        client.post(
            "/api/v1/cart/quote", data=" " * 65537, content_type="application/json"
        ).status_code
        == 413
    )
    response = client.get("/not-found")
    assert response.status_code == 404
    assert response.json["error"]["request_id"]
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert "frame-ancestors 'none'" in response.headers["Content-Security-Policy"]
    assert "Access-Control-Allow-Origin" not in response.headers
    assert client.get("/api/v1/cart/quote").status_code == 405
    assert (
        client.get("/api/v1/catalog/products", headers={"Host": "evil.example"}).status_code == 400
    )


def test_private_api_requires_authentication(client):
    for path in (
        "/api/v1/admin/products",
        "/api/v1/admin/brands",
        "/api/v1/admin/inventory",
        "/api/v1/admin/inventory/movements",
        "/api/v1/auth/session",
    ):
        assert client.get(path).status_code == 401


def test_fail_closed_and_exception_redaction(app, client, monkeypatch):
    def fail(*args, **kwargs):
        raise RuntimeError("SECRET MUST NEVER LEAK")

    monkeypatch.setattr(app.extensions["beront"].queries, "facets", fail)
    response = client.get("/api/v1/catalog/facets")
    assert response.status_code == 500
    assert "SECRET" not in response.text

    def database_down(*args, **kwargs):
        raise OperationalError("SELECT private", {}, Exception("PASSWORD"))

    monkeypatch.setattr(app.extensions["beront"].queries, "facets", database_down)
    response = client.get("/api/v1/catalog/facets")
    assert response.status_code == 503
    assert "PASSWORD" not in response.text and "SELECT" not in response.text


def test_login_rate_limit(settings):
    app = create_app(replace(settings, rate_limits=True))
    client = app.test_client()
    token = client.get("/api/v1/auth/csrf").json["data"]["csrf_token"]
    for _ in range(5):
        response = client.post(
            "/api/v1/auth/login",
            json={"username": "missing", "password": "invalid"},
            headers={"X-CSRFToken": token},
        )
        assert response.status_code == 401
    response = client.post(
        "/api/v1/auth/login",
        json={"username": "missing", "password": "invalid"},
        headers={"X-CSRFToken": token},
    )
    assert response.status_code == 429
    app.extensions["beront"].engine.dispose()


def test_prize_wheel_check_and_spin_share_one_rate_limit(settings):
    app = create_app(replace(settings, rate_limits=True))
    client = app.test_client()
    body = {"code": "RUL-AAAA-BBBB", "locale": "es"}
    for index in range(10):
        path = "/api/v1/prize-wheel/" + ("check" if index % 2 else "spin")
        assert client.post(path, json=body).status_code == 404
    assert client.post("/api/v1/prize-wheel/check", json=body).status_code == 429
    assert client.post("/api/v1/prize-wheel/spin", json=body).status_code == 429
    app.extensions["beront"].engine.dispose()


def test_photos_have_their_own_higher_rate_limit(settings):
    app = create_app(replace(settings, rate_limits=True))
    client = app.test_client()
    photo = f"/media/{'a' * 32}.webp"
    assert {client.get(photo).status_code for _ in range(1800)} == {404}
    assert client.get(photo).status_code == 429
    assert {client.get("/").status_code for _ in range(300)} == {200}
    assert client.get("/").status_code == 429
    app.extensions["beront"].engine.dispose()


def test_root_reports_api_ready_and_version(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json == {"data": {"message": "API lista", "version": "0.1.0", "api": "v1"}}


def test_production_profile_accepts_internal_host_and_secures_the_session(settings, client):
    assert client.get("/", headers={"Host": "api:8000"}).status_code == 400
    assert "Secure" not in client.get("/api/v1/auth/csrf").headers["Set-Cookie"]
    production = create_app(
        replace(settings, environment="production", frontend_origin="https://beront.com")
    )
    internal = production.test_client()
    assert internal.get("/", headers={"Host": "api:8000"}).status_code == 200
    assert internal.get("/", headers={"Host": "evil.example"}).status_code == 400
    response = internal.get("/api/v1/auth/csrf", headers={"Host": "api:8000"})
    assert "Secure" in response.headers["Set-Cookie"]
    production.extensions["beront"].engine.dispose()


def test_real_ip_is_trusted_only_from_loopback_or_in_production(settings):
    from beront.shared.presentation.security import client_address

    def address(app, remote):
        with app.test_request_context(
            "/", headers={"X-Real-IP": "203.0.113.7"}, environ_base={"REMOTE_ADDR": remote}
        ):
            return client_address()

    local = create_app(settings)
    proxied = create_app(
        replace(settings, environment="production", frontend_origin="https://beront.com")
    )
    assert address(local, "127.0.0.1") == "203.0.113.7"
    assert address(local, "172.18.0.3") == "172.18.0.3"
    assert address(proxied, "172.18.0.3") == "203.0.113.7"
    with proxied.test_request_context(
        "/", headers={"X-Real-IP": "not-an-ip"}, environ_base={"REMOTE_ADDR": "172.18.0.3"}
    ):
        assert client_address() == "172.18.0.3"
    for app in (local, proxied):
        app.extensions["beront"].engine.dispose()


def test_health_answers_without_database_or_rate_limit(settings, monkeypatch):
    app = create_app(replace(settings, rate_limits=True))
    client = app.test_client()

    def database_down():
        raise OperationalError("SELECT 1", {}, Exception("down"))

    monkeypatch.setattr(app.extensions["beront"], "uow_factory", database_down)
    for _ in range(320):
        response = client.get("/health")
    assert response.status_code == 200 and response.json == {"status": "ok"}
    app.extensions["beront"].engine.dispose()
