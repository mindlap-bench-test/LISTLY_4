from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from app.database import db_session
from app.schemas import ListCreate, ListOut, ListUpdate

router = APIRouter(tags=["lists"])

_LIST_QUERY = """
    SELECT l.id, l.name, l.is_default, l.created_at,
           (SELECT COUNT(*) FROM task t WHERE t.list_id = l.id AND t.done = 0) AS open_task_count
    FROM list l
"""


def _row_to_list_out(row) -> dict:
    data = dict(row)
    data["is_default"] = bool(data["is_default"])
    return data


def _get_list_row(conn, list_id: int):
    row = conn.execute(_LIST_QUERY + " WHERE l.id = ?", (list_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="List not found")
    return row


@router.get("/lists", response_model=list[ListOut])
def get_lists() -> list[dict]:
    with db_session() as conn:
        rows = conn.execute(_LIST_QUERY + " ORDER BY l.id").fetchall()
    return [_row_to_list_out(row) for row in rows]


@router.post("/lists", response_model=ListOut, status_code=201)
def create_list(payload: ListCreate) -> dict:
    with db_session() as conn:
        cursor = conn.execute(
            "INSERT INTO list (name, is_default, created_at) VALUES (?, 0, ?)",
            (payload.name, datetime.now(timezone.utc).isoformat()),
        )
        row = _get_list_row(conn, cursor.lastrowid)
    return _row_to_list_out(row)


@router.patch("/lists/{list_id}", response_model=ListOut)
def rename_list(list_id: int, payload: ListUpdate) -> dict:
    with db_session() as conn:
        row = _get_list_row(conn, list_id)
        if row["is_default"]:
            raise HTTPException(status_code=400, detail="Cannot rename the Inbox list")
        conn.execute("UPDATE list SET name = ? WHERE id = ?", (payload.name, list_id))
        row = _get_list_row(conn, list_id)
    return _row_to_list_out(row)


@router.delete("/lists/{list_id}", status_code=204)
def delete_list(list_id: int) -> None:
    with db_session() as conn:
        row = _get_list_row(conn, list_id)
        if row["is_default"]:
            raise HTTPException(status_code=400, detail="Cannot delete the Inbox list")
        conn.execute(
            "DELETE FROM task_tag WHERE task_id IN (SELECT id FROM task WHERE list_id = ?)",
            (list_id,),
        )
        conn.execute("DELETE FROM task WHERE list_id = ?", (list_id,))
        conn.execute("DELETE FROM list WHERE id = ?", (list_id,))
