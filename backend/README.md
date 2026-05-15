# Backend — Athletic Records API

FastAPI + SQLAlchemy + PostgreSQL

## Prerequisites

- Python 3.13+
- PostgreSQL running locally
- Database created: `createdb athletic_records_db`

## Setup

```bash
cd backend
uv sync                              # install dependencies
uv run alembic upgrade head          # run database migrations
uv run uvicorn main:app --reload     # start API at http://localhost:8000
```

## API Endpoints

The server runs at `http://localhost:8000`. Interactive docs available at `/docs`.

- **Organizations** — CRUD at `/organizations`
- **Competition Types** — CRUD at `/competition-types`
- **Event Templates** — CRUD at `/event-templates`
- **Competitions** — CRUD at `/competitions`
- **Event Configs** — CRUD at `/event-configs`, seed at `/competitions/{id}/seed-events`
- **Competition Instances** — CRUD at `/competition-instances`, close at `/{id}/close`
- **Event Instances** — CRUD at `/event-instances`, close at `/{id}/close`
- **Competitors** — CRUD at `/competitors`
- **Results** — CRUD at `/results`
- **Rankings** — `/rankings/{event_instance_id}`
- **Leaderboard** — `/leaderboard/{org_id}?event_name=`
