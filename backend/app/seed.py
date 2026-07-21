from datetime import datetime, timezone
from pathlib import Path

from app.database import db_session

INBOX_NAME = "Inbox"


def seed_inbox(db_path: Path | None = None) -> None:
    """Insert the default, non-deletable/non-renamable Inbox list if none exists yet."""
    with db_session(db_path) as conn:
        existing = conn.execute(
            "SELECT id FROM list WHERE is_default = 1"
        ).fetchone()
        if existing is not None:
            return
        conn.execute(
            "INSERT INTO list (name, is_default, created_at) VALUES (?, 1, ?)",
            (INBOX_NAME, datetime.now(timezone.utc).isoformat()),
        )
