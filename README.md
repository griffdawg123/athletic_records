# Athletic Record System

A full-stack application for tracking athletic and swimming event results across organisations, competitions, and years.

## Architecture

```
athletic-records/
├── backend/       FastAPI + SQLAlchemy + PostgreSQL
├── frontend/      React + Vite + MUI
└── ...
```

## Prerequisites

- PostgreSQL running locally
- Python 3.13+
- Node.js 22+

## Setup

### 1. Database

```bash
createdb athletic_records_db
```

### 2. Backend

```bash
cd backend
uv sync                # install dependencies
uv run alembic upgrade head   # run migrations
uv run uvicorn main:app --reload   # start API on :8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev            # start dev server on :5173
```

## Usage Flow

1. **Dashboard** — Create organisations (schools, clubs, etc.)
2. **Templates** — Set up competition types (e.g. Athletics, Swimming) and their event templates
3. **Organisation** — Add competitors, create competitions
4. **Competition** — Seed events from a template or add custom events, create yearly instances
5. **Instance** — Add event instances (heats, year groups), record results, view live rankings
6. **Scoring** — Each event defines its scoring method (min/max/sum/average) and max attempts per competitor
