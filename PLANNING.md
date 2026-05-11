# Planning Document

This document summarizes the planning session for the Athletic Record System. It serves as the blueprint for the scaffolded application.

## 🗄️ Schema Rationale
The schema is designed to enforce strong relational integrity, specifically:
*   **Competitors** can map to multiple **Organizations** via the `Competitor_Organization_Link` junction table.
*   **Events** contain multiple **Attempts**, and each **Attempt** is tied to a specific **Competitor**.
*   **Metrics** store the actual observable results (time/distance) linked to an **Attempt**.

## 🛠️ Build Plan Summary
1.  **Environment Setup**: Use `venv` with `uv` package manager.
2.  **Model Creation**: Define SQLAlchemy models in `backend/models.py`.
3.  **Migration**: Use Alembic to scaffold database migrations based on the compiled models.
4.  **API/Service**: Implement core CRUD logic in `backend/main.py` exposing necessary endpoints and business logic.
5.  **Frontend/UI**: Scaffold the React/Vite client in `frontend/src/`.
6.  **Verification**: Run integration tests upon completion across services.

## ✅ Completed Steps
1.  **Project Structure**: Created `athletic-records/` with `backend/` and `frontend/` directories.
2.  **Backend Dependencies**: Installed FastAPI, SQLAlchemy, Alembic, psycopg2-binary via `uv`.
3.  **Database Models**: Defined `models.py` with Users, Organizations, Competitors, Events, Attempts, Metrics.
4.  **Migration Script**: Created `alembic/versions/001_initial_schema.py` with full table definitions.
5.  **API Endpoints**: Implemented CRUD endpoints in `main.py` with Pydantic models.
6.  **Frontend Setup**: Initialized Vite/React app with Material UI and react-router-dom.
7.  **Components**: Created CompetitorList, EventList, OrganizationList components with API integration.
8.  **CORS**: Added CORS middleware to backend for frontend communication.

## 🚀 Next Steps
1.  Start PostgreSQL server and create `athletic_records_db` database.
2.  Run `uv run alembic upgrade head` to apply migrations.
3.  Start backend: `uv run uvicorn main:app --reload` in backend directory.
4.  Start frontend: `npm run dev` in frontend directory.
5.  Implement actual authentication and form submissions in frontend.
