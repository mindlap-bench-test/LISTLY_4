from app.database import db_session, init_db
from app.seed import INBOX_NAME, seed_inbox


def test_seed_inbox_creates_default_list(db_path):
    init_db(db_path)
    seed_inbox(db_path)

    with db_session(db_path) as conn:
        rows = conn.execute("SELECT name, is_default FROM list").fetchall()

    assert len(rows) == 1
    assert rows[0]["name"] == INBOX_NAME
    assert rows[0]["is_default"] == 1


def test_seed_inbox_is_idempotent(db_path):
    init_db(db_path)
    seed_inbox(db_path)
    seed_inbox(db_path)  # second run must not create a duplicate Inbox

    with db_session(db_path) as conn:
        count = conn.execute("SELECT COUNT(*) AS c FROM list").fetchone()["c"]

    assert count == 1
