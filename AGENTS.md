# Project Plan: Athletic Record System

## Goal
To scaffold a decoupled, full-stack web application that functions as a historical record system for athletic and swimming events. The system must maintain highly relational data integrity across competitors, multiple organizations, and event-specific attempts/metrics.

## Architectural Decisions
1.  **Decoupling:** Backend (FastAPI/Python) and Frontend (React/Vite) will operate on separate deployment paths.
2.  **Database:** PostgreSQL using SQLAlchemy ORM for type safety and migration management.
3.  **Data Model Focus:** The schema explicitly models the many-to-many relationship between `Competitors` and `Organizations`, and the one-to-many relationship of `Metrics` to `Attempts`.

## Implementation Stages (Build Plan)
1.  **Environment Setup:** Finalize dependency installation (`uv add` or `pip`) in the `backend` directory.
2.  **Schema & Models:** Write SQLAlchemy models in `backend/models.py`, defining all necessary tables and relationships (including the Junction Tables: `Competitor_Organization_Link`, `Organization_Membership`).
3.  **Database Migration:** Use Alembic to create the initial migration script based on the defined schema.
4.  **Backend Core API:** Implement the foundational CRUD logic in the `backend/main.py` (or routing files) for:
    *   Authentication (`/auth/login`, `/auth/register`).
    *   Resource Management (Organizations, Competitors, Events).
    *   Core Logging Action: Submitting and validating a `Metric` to an `Attempt`.
5.  **Frontend Scaffolding:** Create the necessary React components structure in `frontend/src/components` and define the initial routes in `frontend/src/App.jsx` pointing to the core API endpoints.
6.  **Testing:** Plan for unit tests on the service layer logic.

## Next Steps
Awaiting approval to proceed with Stage 1 & 2 (Schema & Models).

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:ca08a54f -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

## Session Completion

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase
   bd dolt push
   git push
   git status  # MUST show "up to date with origin"
   ```
5. **Clean up** - Clear stashes, prune remote branches
6. **Verify** - All changes committed AND pushed
7. **Hand off** - Provide context for next session

**CRITICAL RULES:**
- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds
<!-- END BEADS INTEGRATION -->
