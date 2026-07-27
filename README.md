# LISTLY_4

Website Memory turns your browser history into a searchable knowledge base, indexed by ideas instead of URLs.

This repo currently contains the project foundation: build tooling, an app shell, and a data
persistence layer for page visits. Search, collections, and timeline views land in later stories.

## Getting started

```
npm install
npm run dev
```

The app boots an HTTP server (default port `3000`) backed by a local SQLite database
(`data/website-memory.db` by default, override with the `DB_PATH` env var). On first boot the
database has no page visits, so `GET /` reports an empty state.

## Scripts

- `npm run dev` – run the app in development mode
- `npm run build` – compile TypeScript to `dist/`
- `npm start` – run the compiled app
- `npm test` – run the test suite

## Data model

Page visits are persisted with: URL, title, summary, keywords, topics, entities, reading
duration, visit count, notes, and highlights. Schema lives in `src/db/schema.ts`; the
persistence layer is `src/db/pageVisits.ts` (`PageVisitRepository`).
