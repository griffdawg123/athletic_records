# Project Plan: Athletic Record System

## Goal
To scaffold a decoupled, full-stack web application that functions as a historical record system for athletic and swimming events. The system must maintain highly relational data integrity across competitors, multiple organizations, and event-specific results.

## Architectural Decisions
1.  **Decoupling:** Backend (FastAPI/Python) and Frontend (React/Vite) will operate on separate deployment paths.
2.  **Database:** PostgreSQL using SQLAlchemy ORM for type safety and migration management.
3.  **Data Model Focus:** Organisations own competitions (instanced by year), each with event configs (templated from competition types). Results are recorded per competitor per event instance, with support for multiple attempts and configurable scoring.

## Implementation Stages
1.  **Schema & Models:** SQLAlchemy models for Organisation, CompetitionType, EventTemplate, Competition, EventConfig, CompetitionInstance, EventInstance, Competitor, Result.
2.  **Database Migration:** Alembic migration to create all tables.
3.  **Backend API:** FastAPI CRUD endpoints for all resources, ranking computation per event instance, global leaderboard per organisation.
4.  **Frontend Pages:** Dashboard (orgs), OrgDetail (competitions + competitors), CompetitionPage (event configs + instances), CompetitionInstancePage (events + results + rankings), CompetitionTypes (types + templates).

## Next Steps
- Leaderboard page (global across instances)
- Organisation icon upload
- Auth/registration

## Rules

- Keep README.md up to date with any setup, architecture, or usage changes. Update it whenever you add, remove, or modify features that affect how a new developer would understand or run the project.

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
- Plan work with beads issues BEFORE building anything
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
