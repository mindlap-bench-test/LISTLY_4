#!/usr/bin/env bash
# Dev server: creates listly.db (with the v0 schema + Inbox seed) on first run.
set -euo pipefail
cd "$(dirname "$0")"
exec uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
