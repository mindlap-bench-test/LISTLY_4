# LISTLY_4 — AI Workflow Builder

A workflow builder: drag trigger and action nodes onto a canvas, configure them, and (in later
stories) run and monitor workflows.

## Structure

- `server/` — Node.js + TypeScript + Express API, SQLite-backed data model (Workflow, WorkflowNode,
  Execution).
- `client/` — React + TypeScript app (Vite) with the workflow canvas.

## Setup

```
npm install
npm run dev:server   # starts the API on the port in server/.env (see .env.example)
npm run dev:client   # starts the Vite dev server for the canvas UI
```

## Testing

```
npm test
```
