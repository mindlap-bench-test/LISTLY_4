from app.database import db_session, init_db


def test_init_db_creates_all_v0_tables(db_path):
    init_db(db_path)

    with db_session(db_path) as conn:
        tables = {
            row["name"]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type = 'table'"
            ).fetchall()
        }

    assert {"list", "task", "tag", "task_tag"} <= tables


def test_init_db_is_idempotent(db_path):
    init_db(db_path)
    init_db(db_path)  # should not raise or duplicate schema

    with db_session(db_path) as conn:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table' AND name = 'list'"
        ).fetchone()["c"]

    assert count == 1
