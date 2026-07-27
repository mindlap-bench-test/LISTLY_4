# AI Workflow Builder

A no-code automation platform where users describe repetitive work in plain English and the
system converts it into executable, visually-editable workflows.

## Project Structure

```
.
├── server/   Node.js/TypeScript API + SQLite-backed workflow storage
└── client/   React (Vite) workflow canvas UI
```

## Prerequisites

- Node.js 20+
- npm 10+

## Getting Started

Install dependencies for both workspaces from the repo root:

```bash
npm install
```

Run the API server (defaults to http://localhost:4000):

```bash
npm run dev:server
```

Run the canvas app (defaults to http://localhost:5173):

```bash
npm run dev:client
```

Run server tests:

```bash
npm test
```

## Status

This is the foundation slice: project scaffolding, the base data model (`Workflow`, `Node`,
`Execution`), the workflow storage schema, and an empty canvas shell. Workflow logic, triggers,
actions, and execution behavior are implemented in later stories.
