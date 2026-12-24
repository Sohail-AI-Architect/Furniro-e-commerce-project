from fastapi.testclient import TestClient


def _auth_header(client: TestClient, email: str = "buyer@example.com") -> dict[str, str]:
    res = client.post(
        "/api/auth/signup",
        json={"full_name": "Buyer User", "email": email, "password": "StrongPass123"},
    )
    assert res.status_code == 201
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient) -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_products_seeded_and_deterministic(client: TestClient) -> None:
    res = client.get("/api/products")
    assert res.status_code == 200
    body = res.json()
    assert "items" in body
    items = body["items"]
    assert len(items) >= 8
    slugs = [item["slug"] for item in items]
    # Deterministic known catalog entries
    for expected in ["syltherine", "leviosa", "lolito", "respira", "grifo", "muggo", "pingky", "potty", "asgaard-sofa", "outdoor-sofa-set"]:
        assert expected in slugs
    # spot check shape
    first = items[0]
    for key in ["id", "slug", "name", "description", "price", "category", "image"]:
        assert key in first


def test_newsletter_subscribe(client: TestClient) -> None:
    res = client.post("/api/newsletter", json={"email": "news@example.com"})
    assert res.status_code == 200
    body = res.json()
    assert body["ok"] is True
    # idempotent second subscribe
    res2 = client.post("/api/newsletter", json={"email": "news@example.com"})
    assert res2.status_code == 200
    assert res2.json()["ok"] is True


def test_newsletter_invalid_email(client: TestClient) -> None:
    res = client.post("/api/newsletter", json={"email": "not-an-email"})
    assert res.status_code == 422


def test_contact_submit(client: TestClient) -> None:
    res = client.post(
        "/api/contact",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Question",
            "message": "Hello, I would like to know more.",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["ok"] is True
    assert isinstance(body["inquiry_id"], int)


def test_contact_invalid_payload(client: TestClient) -> None:
    res = client.post(
        "/api/contact",
        json={"name": "T", "email": "bad", "subject": "", "message": "hi"},
    )
    assert res.status_code == 422


def _order_payload() -> dict:
    return {
        "items": [
            {"product_id": "syltherine", "quantity": 2},
            {"product_id": "muggo", "quantity": 1},
        ],
        "customer": {
            "first_name": "Jane",
            "last_name": "Doe",
            "company_name": "",
            "country": "Sri Lanka",
            "street_address": "123 Main St",
            "city": "Colombo",
            "province": "Western Province",
            "zip_code": "10000",
            "phone": "+94112223344",
            "email": "jane@example.com",
            "additional_info": "",
        },
        "payment_method": "bank",
    }


def test_create_order_guest(client: TestClient) -> None:
    res = client.post("/api/orders", json=_order_payload())
    assert res.status_code == 201
    body = res.json()
    assert body["status"] == "placed"
    # syltherine 2,500,000 * 2 + muggo 150,000 * 1 = 5,150,000
    assert body["total_amount"] == 5150000
    assert len(body["items"]) == 2
    assert body["items"][0]["line_total"] == 5000000
    assert body["items"][1]["line_total"] == 150000


def test_create_order_authenticated_links_user(client: TestClient) -> None:
    headers = _auth_header(client, "linked@example.com")
    res = client.post("/api/orders", json=_order_payload(), headers=headers)
    assert res.status_code == 201
    body = res.json()
    assert body["total_amount"] == 5150000
    assert body["status"] == "placed"


def test_create_order_rejects_invalid_token(client: TestClient) -> None:
    res = client.post(
        "/api/orders",
        json=_order_payload(),
        headers={"Authorization": "Bearer invalid-token"},
    )
    assert res.status_code == 401


def test_create_order_unknown_product(client: TestClient) -> None:
    payload = _order_payload()
    payload["items"][0]["product_id"] = "does-not-exist"
    res = client.post("/api/orders", json=payload)
    assert res.status_code == 400
