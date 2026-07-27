# Website Memory

Website Memory turns browser history into a searchable knowledge base by capturing the
pages you visit along with the context that makes them worth remembering.

This repository currently contains the project foundation and a natural-language search
engine over page visits: build tooling, the base app shell, the database schema, a
persistence layer for page visit records, and a search/filter query API. Collections and
timeline features are not implemented yet.

## Stack

- TypeScript (Node.js, ESM)
- Express for the app shell / HTTP API
- SQLite (via `better-sqlite3`) for storage

## Getting started

```bash
npm install
npm run dev
```

The server boots on `http://localhost:3000` and shows an empty-state shell. The SQLite
database is created automatically at `data/website-memory.db` (override with the
`DATABASE_PATH` env var) and the schema is applied on startup.

## Scripts

- `npm run dev` — run the app with hot reload
- `npm run build` — compile to `dist/`
- `npm start` — run the compiled app (run `npm run build` first)
- `npm test` — run the unit tests
- `npm run typecheck` — type-check without emitting

## Data model

Page visits are stored in the `page_visits` table:

| column                    | type    | notes                        |
|----------------------------|---------|-------------------------------|
| id                        | integer | primary key                  |
| url                       | text    | required                     |
| domain                    | text    | derived from `url` on create |
| title                     | text    |                               |
| summary                   | text    |                               |
| keywords                  | text    | JSON array                   |
| topics                    | text    | JSON array                   |
| entities                  | text    | JSON array                   |
| reading_duration_seconds  | integer |                               |
| visit_count               | integer | defaults to 1                |
| notes                     | text    |                               |
| highlights                | text    | JSON array                   |
| created_at / updated_at   | text    | ISO timestamps, set on insert |

## API

- `POST /api/page-visits` — create a page visit record (`url` required)
- `GET /api/page-visits/:id` — retrieve a page visit record by id
- `GET /api/page-visits` — search and filter page visits, ranked by relevance when `q` is
  given. Query params (all optional, combinable):
  - `q` — natural language query matched against title, summary, keywords, topics, and
    entities
  - `tags` — comma-separated list of keywords to filter by
  - `topic` — a single topic to filter by
  - `domain` — exact domain to filter by (e.g. `developer.mozilla.org`)
  - `dateFrom` / `dateTo` — ISO date (`YYYY-MM-DD`) or timestamp bounds on `created_at`