from fastapi import APIRouter, HTTPException

from app.database import db_session
from app.schemas import TagCreate, TagOut

router = APIRouter(tags=["tags"])


def _row_to_tag_out(row) -> dict:
    return dict(row)


@router.get("/tags", response_model=list[TagOut])
def get_tags() -> list[dict]:
    with db_session() as conn:
        rows = conn.execute("SELECT id, name FROM tag ORDER BY name").fetchall()
    return [_row_to_tag_out(row) for row in rows]


@router.post("/tags", response_model=TagOut, status_code=201)
def create_tag(payload: TagCreate) -> dict:
    with db_session() as conn:
        existing = conn.execute("SELECT 1 FROM tag WHERE name = ?", (payload.name,)).fetchone()
        if existing is not None:
            raise HTTPException(status_code=409, detail="Tag name already exists")
        cursor = conn.execute("INSERT INTO tag (name) VALUES (?)", (payload.name,))
        row = conn.execute("SELECT id, name FROM tag WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return _row_to_tag_out(row)


@router.delete("/tags/{tag_id}", status_code=204)
def delete_tag(tag_id: int) -> None:
    with db_session() as conn:
        row = conn.execute("SELECT 1 FROM tag WHERE id = ?", (tag_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Tag not found")
        conn.execute("DELETE FROM task_tag WHERE tag_id = ?", (tag_id,))
        conn.execute("DELETE FROM tag WHERE id = ?", (tag_id,))
