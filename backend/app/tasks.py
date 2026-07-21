from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException

from app.database import db_session
from app.schemas import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(tags=["tasks"])

_TASK_COLUMNS = "id, list_id, title, description, due_date, priority, done, created_at, updated_at"


def _row_to_task_out(row) -> dict:
    data = dict(row)
    data["done"] = bool(data["done"])
    data["tags"] = []
    return data


def _get_task_row(conn, task_id: int):
    row = conn.execute(f"SELECT {_TASK_COLUMNS} FROM task WHERE id = ?", (task_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return row


def _list_exists(conn, list_id: int) -> bool:
    return conn.execute("SELECT 1 FROM list WHERE id = ?", (list_id,)).fetchone() is not None


@router.get("/tasks", response_model=list[TaskOut])
def get_tasks(list_id: Optional[int] = None) -> list[dict]:
    query = f"SELECT {_TASK_COLUMNS} FROM task"
    params: tuple = ()
    if list_id is not None:
        query += " WHERE list_id = ?"
        params = (list_id,)
    query += " ORDER BY done ASC, id ASC"
    with db_session() as conn:
        rows = conn.execute(query, params).fetchall()
    return [_row_to_task_out(row) for row in rows]


@router.post("/tasks", response_model=TaskOut, status_code=201)
def create_task(payload: TaskCreate) -> dict:
    with db_session() as conn:
        if not _list_exists(conn, payload.list_id):
            raise HTTPException(status_code=404, detail="List not found")
        now = datetime.now(timezone.utc).isoformat()
        cursor = conn.execute(
            """
            INSERT INTO task (list_id, title, description, due_date, priority, done, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, 0, ?, ?)
            """,
            (
                payload.list_id,
                payload.title,
                payload.description,
                payload.due_date,
                payload.priority,
                now,
                now,
            ),
        )
        row = _get_task_row(conn, cursor.lastrowid)
    return _row_to_task_out(row)


@router.get("/tasks/{task_id}", response_model=TaskOut)
def get_task(task_id: int) -> dict:
    with db_session() as conn:
        row = _get_task_row(conn, task_id)
    return _row_to_task_out(row)


@router.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, payload: TaskUpdate) -> dict:
    updates = payload.model_dump(exclude_unset=True, exclude={"tags"})
    with db_session() as conn:
        _get_task_row(conn, task_id)
        if "list_id" in updates and not _list_exists(conn, updates["list_id"]):
            raise HTTPException(status_code=404, detail="List not found")
        if updates:
            updates["updated_at"] = datetime.now(timezone.utc).isoformat()
            set_clause = ", ".join(f"{field} = ?" for field in updates)
            values = list(updates.values()) + [task_id]
            conn.execute(f"UPDATE task SET {set_clause} WHERE id = ?", values)
        row = _get_task_row(conn, task_id)
    return _row_to_task_out(row)


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int) -> None:
    with db_session() as conn:
        _get_task_row(conn, task_id)
        conn.execute("DELETE FROM task_tag WHERE task_id = ?", (task_id,))
        conn.execute("DELETE FROM task WHERE id = ?", (task_id,))
