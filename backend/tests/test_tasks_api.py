from fastapi.testclient import TestClient

from app.main import app
from app.seed import INBOX_NAME


def _inbox_id(client):
    body = client.get("/lists").json()
    return next(item["id"] for item in body if item["name"] == INBOX_NAME)


def test_create_task_requires_title(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        response = client.post("/tasks", json={"list_id": list_id, "title": ""})

    assert response.status_code == 422


def test_create_task_defaults_priority_and_done(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        response = client.post("/tasks", json={"list_id": list_id, "title": "Buy milk"})

    assert response.status_code == 201
    body = response.json()
    assert body["priority"] == "medium"
    assert body["done"] is False
    assert body["description"] is None
    assert body["due_date"] is None


def test_create_task_with_all_fields(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        response = client.post(
            "/tasks",
            json={
                "list_id": list_id,
                "title": "Ship report",
                "description": "Quarterly numbers",
                "due_date": "2026-08-01",
                "priority": "high",
            },
        )

    body = response.json()
    assert body["description"] == "Quarterly numbers"
    assert body["due_date"] == "2026-08-01"
    assert body["priority"] == "high"


def test_create_task_rejects_invalid_priority(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        response = client.post(
            "/tasks", json={"list_id": list_id, "title": "X", "priority": "urgent"}
        )

    assert response.status_code == 422


def test_create_task_rejects_missing_list(db_path):
    with TestClient(app) as client:
        response = client.post("/tasks", json={"list_id": 999, "title": "X"})

    assert response.status_code == 404


def test_get_tasks_filters_by_list_id(db_path):
    with TestClient(app) as client:
        inbox_id = _inbox_id(client)
        other_id = client.post("/lists", json={"name": "Work"}).json()["id"]
        client.post("/tasks", json={"list_id": inbox_id, "title": "In inbox"})
        client.post("/tasks", json={"list_id": other_id, "title": "In work"})

        inbox_tasks = client.get("/tasks", params={"list_id": inbox_id}).json()
        all_tasks = client.get("/tasks").json()

    assert [t["title"] for t in inbox_tasks] == ["In inbox"]
    assert len(all_tasks) == 2


def test_edit_task_updates_only_provided_fields(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        task = client.post(
            "/tasks", json={"list_id": list_id, "title": "Original", "priority": "low"}
        ).json()

        response = client.patch(f"/tasks/{task['id']}", json={"priority": "high"})

    body = response.json()
    assert body["title"] == "Original"
    assert body["priority"] == "high"
    assert body["created_at"] == task["created_at"]


def test_move_task_to_different_list(db_path):
    with TestClient(app) as client:
        inbox_id = _inbox_id(client)
        other_id = client.post("/lists", json={"name": "Work"}).json()["id"]
        task = client.post("/tasks", json={"list_id": inbox_id, "title": "Movable"}).json()

        response = client.patch(f"/tasks/{task['id']}", json={"list_id": other_id})

    assert response.status_code == 200
    assert response.json()["list_id"] == other_id


def test_move_task_to_missing_list_returns_404(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        task = client.post("/tasks", json={"list_id": list_id, "title": "X"}).json()

        response = client.patch(f"/tasks/{task['id']}", json={"list_id": 999})

    assert response.status_code == 404


def test_toggle_done_and_sort_order(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        first = client.post("/tasks", json={"list_id": list_id, "title": "First"}).json()
        second = client.post("/tasks", json={"list_id": list_id, "title": "Second"}).json()

        toggle_response = client.patch(f"/tasks/{first['id']}", json={"done": True})
        ordered = client.get("/tasks", params={"list_id": list_id}).json()

    assert toggle_response.json()["done"] is True
    assert [t["id"] for t in ordered] == [second["id"], first["id"]]


def test_delete_task(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        task = client.post("/tasks", json={"list_id": list_id, "title": "X"}).json()

        delete_response = client.delete(f"/tasks/{task['id']}")
        get_response = client.get(f"/tasks/{task['id']}")

    assert delete_response.status_code == 204
    assert get_response.status_code == 404


def test_get_missing_task_returns_404(db_path):
    with TestClient(app) as client:
        response = client.get("/tasks/999")

    assert response.status_code == 404
