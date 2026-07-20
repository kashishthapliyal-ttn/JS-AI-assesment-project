# Task List — Cursor Workflow

This file tracks the spec-driven implementation tasks used with Cursor. Each task links to the spec section it implements and records the prompt approach used.

## Phase 1: Backend Foundations

- [x] T-01: Scaffold `src/backend/` — `package.json`, `tsconfig.json`, `src/app.ts` (app factory), `src/server.ts`
  - Spec: design-notes.md § Backend Design
  - Prompt approach: "Scaffold an Express + TypeScript app at src/backend/ with these dependencies: express, pg, dotenv, zod, cors. Use a createApp(pool) factory so the pg Pool can be injected for tests. tsconfig strict, outDir dist/."

- [x] T-02: Config + database module — `src/config.ts` (dotenv), `src/db.ts` (pg Pool)
  - Spec: data-model.md, setup-notes.md
  - Prompt approach: "Create config.ts that loads .env via dotenv and exports DB settings, and db.ts that creates a pg Pool from that config."

- [x] T-03: Schema SQL — `database/schema.sql` — users, tickets, comments (PostgreSQL)
  - Spec: data-model.md
  - Prompt approach: "Write PostgreSQL CREATE TABLE statements (SERIAL PKs, CHECK constraints for enums, FKs, TIMESTAMPTZ) for users, tickets, comments based on this data model: [paste data-model.md]"

- [x] T-04: Seed data — `database/seed.sql` + `src/seedRunner.ts`
  - Spec: data-model.md § Seed Data
  - Prompt approach: "Write an idempotent Postgres seed.sql (ON CONFLICT DO NOTHING + setval) with 4 users, 3 tickets, 4 comments, and a seedRunner.ts that reads and executes it via pg."

## Phase 2: Domain Logic

- [x] T-05: State machine — `src/stateMachine.ts`
  - Spec: spec.md § Status State Machine
  - Prompt approach: "Implement a canTransition(from: TicketStatus, to: TicketStatus): boolean function. The allowed transitions are: [list]. Return false for all others."

- [x] T-06: Zod schemas — `src/schemas.ts`
  - Spec: api-contract.md § Validation Rules
  - Prompt approach: "Write Zod schemas for CreateTicketSchema, UpdateTicketSchema, StatusChangeSchema, CreateCommentSchema based on this API contract: [paste relevant sections]"

- [x] T-07: Error middleware — `src/middleware/errorHandler.ts`
  - Spec: design-notes.md § Error Handling Strategy
  - Prompt approach: "Write an Express error-handling middleware that catches ValidationError (400), NotFoundError (404), TransitionError (422), and all other errors (500). Return { error, details? }."

## Phase 3: Routes

- [x] T-08: Users route — `src/routes/users.ts` — GET /api/users
- [x] T-09: Tickets routes — `src/routes/tickets.ts` — GET, POST, GET/:id, PATCH/:id
- [x] T-10: Status route — PATCH /api/tickets/:id/status — guarded by state machine
- [x] T-11: Comments route — POST /api/tickets/:id/comments

## Phase 4: Tests

- [x] T-12: Test helper — `tests/helpers/testDb.ts` — pg-mem pool, applies schema.sql, seeds users
- [x] T-13: State machine + CRUD/validation tests — `tests/stateMachine.test.ts` (26 tests, all passing)

## Phase 5: Frontend

- [x] T-15: Scaffold `src/frontend/` via Vite — react-ts template
- [x] T-16: API client — `src/api/client.ts`
- [x] T-17: TicketList page
- [x] T-18: CreateTicketForm component
- [x] T-19: TicketDetail page
- [x] T-20: StatusControl component
- [x] T-21: Comments component
- [x] T-22: EditTicketForm component
