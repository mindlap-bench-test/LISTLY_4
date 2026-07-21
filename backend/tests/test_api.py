from fastapi.testclient import TestClient

from app.main import app
from app.seed import INBOX_NAME


def test_health_returns_ok(db_path):
    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_get_lists_returns_seeded_inbox(db_path):
    with TestClient(app) as client:
        response = client.get("/lists")

    assert response.status_code == 200
    body = response.json()
    assert len(body) == 1
    assert body[0]["name"] == INBOX_NAME
    assert body[0]["is_default"] is True
