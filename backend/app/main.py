from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import db_session, init_db
from app.schemas import ListOut
from app.seed import seed_inbox

app = FastAPI(title="Listly API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()
    seed_inbox()


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/lists", response_model=list[ListOut])
def get_lists() -> list[dict]:
    with db_session() as conn:
        rows = conn.execute(
            "SELECT id, name, is_default, created_at FROM list ORDER BY id"
        ).fetchall()
    return [dict(row) for row in rows]
