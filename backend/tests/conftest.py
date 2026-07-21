import pytest

from app import database


@pytest.fixture
def db_path(tmp_path, monkeypatch):
    path = tmp_path / "listly-test.db"
    monkeypatch.setattr(database, "DB_PATH", path)
    return path
