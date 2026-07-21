# LISTLY_4

A single-user todo app: FastAPI + SQLite backend, React frontend.

## Backend

```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
./run.sh          # dev server on http://localhost:8000, creates listly.db on first run
pytest            # run tests
```

## Frontend

```
cd frontend
npm install
npm run dev        # dev server on http://localhost:5173
```

Set `VITE_API_URL` (see `.env.example`) if the backend isn't on `http://localhost:8000`.
