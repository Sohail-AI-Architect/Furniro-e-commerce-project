from datetime import datetime, timedelta, timezone

import jwt
from fastapi.testclient import TestClient

from app.config import settings


def _signup_payload(email: str = "jane@example.com", password: str = "StrongPass123") -> dict:
    return {"full_name": "Jane Doe", "email": email, "password": password}


def test_signup_success(client: TestClient) -> None:
    res = client.post("/api/auth/signup", json=_signup_payload())
    assert res.status_code == 201
    body = res.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["email"] == "jane@example.com"
    assert body["user"]["full_name"] == "Jane Doe"
    assert "id" in body["user"]


def test_signup_duplicate_returns_409(client: TestClient) -> None:
    first = client.post("/api/auth/signup", json=_signup_payload("dupe@example.com"))
    assert first.status_code == 201
    second = client.post("/api/auth/signup", json=_signup_payload("dupe@example.com"))
    assert second.status_code == 409
    assert "already exists" in second.json()["detail"].lower()


def test_signup_weak_password_returns_400(client: TestClient) -> None:
    res = client.post("/api/auth/signup", json=_signup_payload("weak@example.com", password="short"))
    assert res.status_code == 422 or res.status_code == 400
    # pydantic validation returns 422; either indicates rejection


def test_signin_success(client: TestClient) -> None:
    client.post("/api/auth/signup", json=_signup_payload("signin@example.com", "StrongPass123"))
    res = client.post("/api/auth/signin", json={"email": "signin@example.com", "password": "StrongPass123"})
    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["user"]["email"] == "signin@example.com"


def test_signin_wrong_password_returns_401(client: TestClient) -> None:
    client.post("/api/auth/signup", json=_signup_payload("wrongpw@example.com", "StrongPass123"))
    res = client.post("/api/auth/signin", json={"email": "wrongpw@example.com", "password": "BadPass999"})
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid email or password."
    assert res.headers.get("www-authenticate", "").lower() == "bearer"


def test_me_with_valid_token(client: TestClient) -> None:
    signup = client.post("/api/auth/signup", json=_signup_payload("me@example.com", "StrongPass123"))
    token = signup.json()["access_token"]
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "me@example.com"


def test_me_missing_token_returns_401(client: TestClient) -> None:
    res = client.get("/api/auth/me")
    assert res.status_code == 401
    assert res.headers.get("www-authenticate", "").lower() == "bearer"


def test_me_invalid_token_returns_401(client: TestClient) -> None:
    res = client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"})
    assert res.status_code == 401
    assert res.headers.get("www-authenticate", "").lower() == "bearer"


def test_me_expired_token_returns_401(client: TestClient) -> None:
    signup = client.post("/api/auth/signup", json=_signup_payload("expired@example.com", "StrongPass123"))
    user_id = signup.json()["user"]["id"]
    expired = jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=10),
            "iat": datetime.now(timezone.utc) - timedelta(minutes=20),
            "type": "access",
        },
        settings.resolved_jwt_secret(),
        algorithm=settings.jwt_algorithm,
    )
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert res.status_code == 401
    assert "expired" in res.json()["detail"].lower()


def test_me_forged_token_returns_401(client: TestClient) -> None:
    signup = client.post("/api/auth/signup", json=_signup_payload("forged@example.com", "StrongPass123"))
    user_id = signup.json()["user"]["id"]
    forged = jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=30),
            "iat": datetime.now(timezone.utc),
            "type": "access",
        },
        "wrong-secret-key-for-forgery-test",
        algorithm=settings.jwt_algorithm,
    )
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged}"})
    assert res.status_code == 401
