from fastapi.testclient import TestClient

from app.main import app
from app.seed import INBOX_NAME


def _inbox_id(client):
    body = client.get("/lists").json()
    return next(item["id"] for item in body if item["name"] == INBOX_NAME)


def test_create_tag_requires_name(db_path):
    with TestClient(app) as client:
        response = client.post("/tags", json={"name": ""})

    assert response.status_code == 422


def test_create_tag_returns_new_tag(db_path):
    with TestClient(app) as client:
        response = client.post("/tags", json={"name": "urgent"})

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "urgent"
    assert "id" in body


def test_create_tag_rejects_duplicate_name(db_path):
    with TestClient(app) as client:
        client.post("/tags", json={"name": "urgent"})
        response = client.post("/tags", json={"name": "urgent"})

    assert response.status_code == 409


def test_get_tags_lists_all(db_path):
    with TestClient(app) as client:
        client.post("/tags", json={"name": "urgent"})
        client.post("/tags", json={"name": "home"})

        response = client.get("/tags")

    names = [tag["name"] for tag in response.json()]
    assert names == ["home", "urgent"]


def test_delete_tag(db_path):
    with TestClient(app) as client:
        tag = client.post("/tags", json={"name": "urgent"}).json()

        delete_response = client.delete(f"/tags/{tag['id']}")
        list_response = client.get("/tags")

    assert delete_response.status_code == 204
    assert list_response.json() == []


def test_delete_missing_tag_returns_404(db_path):
    with TestClient(app) as client:
        response = client.delete("/tags/999")

    assert response.status_code == 404


def test_create_task_with_tags_attaches_them(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        client.post("/tags", json={"name": "urgent"})
        client.post("/tags", json={"name": "home"})

        response = client.post(
            "/tasks",
            json={"list_id": list_id, "title": "Buy milk", "tags": ["urgent", "home"]},
        )

    assert response.status_code == 201
    assert response.json()["tags"] == ["home", "urgent"]


def test_create_task_with_unknown_tag_returns_404(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)

        response = client.post(
            "/tasks", json={"list_id": list_id, "title": "Buy milk", "tags": ["ghost"]}
        )

    assert response.status_code == 404


def test_attach_tag_to_task_via_patch(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        client.post("/tags", json={"name": "urgent"})
        task = client.post("/tasks", json={"list_id": list_id, "title": "Buy milk"}).json()

        response = client.patch(f"/tasks/{task['id']}", json={"tags": ["urgent"]})

    assert response.status_code == 200
    assert response.json()["tags"] == ["urgent"]


def test_detach_tag_from_task_via_patch(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        client.post("/tags", json={"name": "urgent"})
        task = client.post(
            "/tasks", json={"list_id": list_id, "title": "Buy milk", "tags": ["urgent"]}
        ).json()

        response = client.patch(f"/tasks/{task['id']}", json={"tags": []})

    assert response.status_code == 200
    assert response.json()["tags"] == []


def test_patch_without_tags_field_leaves_tags_untouched(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        client.post("/tags", json={"name": "urgent"})
        task = client.post(
            "/tasks", json={"list_id": list_id, "title": "Buy milk", "tags": ["urgent"]}
        ).json()

        response = client.patch(f"/tasks/{task['id']}", json={"priority": "high"})

    body = response.json()
    assert body["priority"] == "high"
    assert body["tags"] == ["urgent"]


def test_attach_unknown_tag_name_returns_404(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        task = client.post("/tasks", json={"list_id": list_id, "title": "Buy milk"}).json()

        response = client.patch(f"/tasks/{task['id']}", json={"tags": ["ghost"]})

    assert response.status_code == 404


def test_delete_tag_detaches_it_from_tasks_without_other_changes(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        tag = client.post("/tags", json={"name": "urgent"}).json()
        task = client.post(
            "/tasks", json={"list_id": list_id, "title": "Buy milk", "tags": ["urgent"]}
        ).json()

        client.delete(f"/tags/{tag['id']}")
        response = client.get(f"/tasks/{task['id']}")

    body = response.json()
    assert body["tags"] == []
    assert body["title"] == "Buy milk"


def test_delete_task_removes_its_tag_links(db_path):
    with TestClient(app) as client:
        list_id = _inbox_id(client)
        client.post("/tags", json={"name": "urgent"})
        task = client.post(
            "/tasks", json={"list_id": list_id, "title": "Buy milk", "tags": ["urgent"]}
        ).json()

        delete_response = client.delete(f"/tasks/{task['id']}")
        tags_response = client.get("/tags")

    assert delete_response.status_code == 204
    assert [tag["name"] for tag in tags_response.json()] == ["urgent"]
