from fastapi.testclient import TestClient

from app.main import app
from app.seed import INBOX_NAME


def _inbox_id(client):
    body = client.get("/lists").json()
    return next(item["id"] for item in body if item["name"] == INBOX_NAME)


def test_create_list_requires_name(db_path):
    with TestClient(app) as client:
        response = client.post("/lists", json={"name": ""})

    assert response.status_code == 422


def test_create_list_returns_new_list_with_zero_open_tasks(db_path):
    with TestClient(app) as client:
        response = client.post("/lists", json={"name": "Work"})

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Work"
    assert body["is_default"] is False
    assert body["open_task_count"] == 0


def test_get_lists_reflects_open_task_count(db_path):
    with TestClient(app) as client:
        list_id = client.post("/lists", json={"name": "Work"}).json()["id"]
        client.post("/tasks", json={"list_id": list_id, "title": "A"})
        done_task = client.post("/tasks", json={"list_id": list_id, "title": "B"}).json()
        client.patch(f"/tasks/{done_task['id']}", json={"done": True})

        body = client.get("/lists").json()

    work_list = next(item for item in body if item["id"] == list_id)
    assert work_list["open_task_count"] == 1


def test_rename_list(db_path):
    with TestClient(app) as client:
        list_id = client.post("/lists", json={"name": "Work"}).json()["id"]
        response = client.patch(f"/lists/{list_id}", json={"name": "Errands"})

    assert response.status_code == 200
    assert response.json()["name"] == "Errands"


def test_rename_inbox_is_rejected(db_path):
    with TestClient(app) as client:
        inbox_id = _inbox_id(client)
        response = client.patch(f"/lists/{inbox_id}", json={"name": "Nope"})

    assert response.status_code == 400


def test_delete_inbox_is_rejected(db_path):
    with TestClient(app) as client:
        inbox_id = _inbox_id(client)
        response = client.delete(f"/lists/{inbox_id}")

    assert response.status_code == 400


def test_delete_list_cascades_to_tasks(db_path):
    with TestClient(app) as client:
        list_id = client.post("/lists", json={"name": "Work"}).json()["id"]
        task_id = client.post("/tasks", json={"list_id": list_id, "title": "A"}).json()["id"]

        delete_response = client.delete(f"/lists/{list_id}")
        get_task_response = client.get(f"/tasks/{task_id}")
        get_lists_response = client.get("/lists")

    assert delete_response.status_code == 204
    assert get_task_response.status_code == 404
    assert all(item["id"] != list_id for item in get_lists_response.json())


def test_delete_missing_list_returns_404(db_path):
    with TestClient(app) as client:
        response = client.delete("/lists/999")

    assert response.status_code == 404
