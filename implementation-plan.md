# Implementation Plan

## Overview

Build the Core Support Ticket Management System in a spec-driven, test-verified sequence. The project uses Node.js + Express + TypeScript for the backend, React + Vite + TypeScript for the frontend, and PostgreSQL (via the `pg` driver, credentials in `.env`) for persistence.

> Note: an initial iteration used SQLite; the project was migrated to PostgreSQL (local, managed via pgAdmin) per requirements. Integration tests use `pg-mem` so they remain self-contained.

The implementation follows this order: scaffold → backend foundations → state machine → routes + validation → integration tests → frontend → lifecycle artifacts. This ensures the backend contract is stable before the frontend is built against it, and tests are written alongside (not after) the relevant code.

## Task Breakdown

### Phase 0 — Scaffold & Context (done)

| Task                      | Output                                             |
| ------------------------- | -------------------------------------------------- |
| Git init + .gitignore     | `.gitignore`, folder structure                     |
| Planning artifacts        | All markdown docs in repo root                     |
| Cursor persistent context | `.cursor/rules/`, `tool-specific/cursor-workflow/` |

### Phase 1 — Backend Foundations

| Task                            | Output                                                |
| ------------------------------- | ----------------------------------------------------- |
| Backend package.json + tsconfig | `src/backend/package.json`, `tsconfig.json`           |
| Express app entry point         | `src/backend/src/app.ts`, `src/backend/src/server.ts` |
| Database module                 | `src/backend/src/db.ts` — creates pg Pool from .env   |
| Schema SQL                      | `database/schema.sql` — Users, Tickets, Comments      |
| Seed script                     | `database/seed.ts` — 4 seeded users                   |

### Phase 2 — Domain Logic

| Task                      | Output                                       |
| ------------------------- | -------------------------------------------- |
| Status state machine      | `src/backend/src/stateMachine.ts`            |
| Zod validation schemas    | `src/backend/src/schemas.ts`                 |
| Error handling middleware | `src/backend/src/middleware/errorHandler.ts` |

### Phase 3 — API Routes

| Task                | Output                                                |
| ------------------- | ----------------------------------------------------- |
| Users route         | `GET /api/users`                                      |
| Tickets CRUD routes | `GET/POST /api/tickets`, `GET/PATCH /api/tickets/:id` |
| Status change route | `PATCH /api/tickets/:id/status`                       |
| Comments route      | `POST /api/tickets/:id/comments`                      |

### Phase 4 — Integration Tests

| Task                 | Output                       |
| -------------------- | ---------------------------- |
| Test setup (temp DB) | `tests/setup.ts`             |
| State machine tests  | `tests/stateMachine.test.ts` |
| Ticket CRUD tests    | `tests/tickets.test.ts`      |

### Phase 5 — Frontend

| Task                       | Output                                             |
| -------------------------- | -------------------------------------------------- |
| Vite + React + TS scaffold | `src/frontend/`                                    |
| API client                 | `src/frontend/src/api/client.ts`                   |
| Ticket list page           | `src/frontend/src/pages/TicketList.tsx`            |
| Ticket create form         | `src/frontend/src/components/CreateTicketForm.tsx` |
| Ticket detail page         | `src/frontend/src/pages/TicketDetail.tsx`          |
| Status transition control  | `src/frontend/src/components/StatusControl.tsx`    |
| Comments section           | `src/frontend/src/components/Comments.tsx`         |
| Edit form                  | `src/frontend/src/components/EditTicketForm.tsx`   |

### Phase 6 — Lifecycle Artifacts

| Task                   | Output                                     |
| ---------------------- | ------------------------------------------ |
| README                 | `README.md`                                |
| Test results           | `test-results.md`                          |
| Debugging notes        | `debugging-notes.md`                       |
| Code review notes      | `code-review-notes.md` / `review-fixes.md` |
| PR description         | `pr-description.md`                        |
| Reflection             | `reflection.md`                            |
| Final AI usage summary | `final-ai-usage-summary.md`                |
| Prompt history         | `ai-prompts/*.md`                          |

## Milestones

| Milestone              | Criteria                                                                |
| ---------------------- | ----------------------------------------------------------------------- |
| M1: Backend green      | All integration tests pass; `npm test` exits 0                          |
| M2: Full stack working | Frontend connects to backend; all Core acceptance criteria met manually |
| M3: Submission ready   | All lifecycle artifacts present; README runnable from scratch           |

## AI Usage Plan

| Phase    | How AI Is Used                                                                 |
| -------- | ------------------------------------------------------------------------------ |
| Planning | Generate and review data model, API contract, state machine                    |
| Backend  | Generate route handlers, validation schemas, DB queries — one module at a time |
| Tests    | Generate test scaffold; I review test coverage and add missed cases            |
| Frontend | Generate component scaffolds; I wire state and API calls                       |
| Review   | AI-assisted code review of state machine and validation logic                  |
| Docs     | AI-assisted drafts of reflection, PR description, final summary                |

## Risks

| Risk                                            | Likelihood                     | Impact                            |
| ----------------------------------------------- | ------------------------------ | --------------------------------- |
| State machine bypass via direct DB manipulation | Low (local DB, internal users) | Medium                            |
| Type mismatches between frontend and backend    | Medium                         | Low (caught by tsc)               |
| pg-mem feature gaps vs real Postgres            | Medium                         | Low (simple schema; documented)   |
| AI generating tests that pass trivially         | Medium                         | High — mitigated by manual review |

## Mitigation

- State machine lives in a single backend module; all status changes go through it.
- Shared TypeScript types extracted into `src/backend/src/types.ts` and imported by both routes and tests.
- Tests run sequentially in Vitest with a fresh DB per test file.
- Every AI-generated test is read and reasoned about before accepting.
