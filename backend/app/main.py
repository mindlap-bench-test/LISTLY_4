from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.lists import router as lists_router
from app.seed import seed_inbox
from app.tags import router as tags_router
from app.tasks import router as tasks_router

app = FastAPI(title="Listly API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(lists_router)
app.include_router(tasks_router)
app.include_router(tags_router)


@app.on_event("startup")
def on_startup() -> None:
    init_db()
    seed_inbox()


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
