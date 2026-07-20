# Design Notes

## Architecture Overview

```
┌─────────────────────────────────────────┐
│           React + Vite (TS)             │
│  Port 5173 (dev)                        │
│  Proxies /api/* → backend:3001          │
└─────────────┬───────────────────────────┘
              │ HTTP REST / JSON
┌─────────────▼───────────────────────────┐
│         Express API (TS)                │
│  Port 3001                              │
│  Routes → Validation (Zod) →           │
│  State Machine → SQL (pg)               │
└─────────────┬───────────────────────────┘
              │ pg (node-postgres) connection pool
┌─────────────▼───────────────────────────┐
│         PostgreSQL (local)              │
│  DB: support_tickets (via pgAdmin)      │
│  Credentials from .env (gitignored)     │
└─────────────────────────────────────────┘
```

The frontend proxies API requests (Vite dev proxy) to avoid CORS during development. In tests, the Express app is created with an injected `pg-mem` pool and driven by Supertest — no network or real database.

## Frontend Design

- **Framework**: React 18 with React Router v6.
- **Styling**: Plain CSS with CSS custom properties (no CSS framework).
- **State**: Local React state + `useEffect` data fetching; no external state manager for Core scope.
- **Pages**:
  - `/` — Ticket list with debounced keyword search + status filter.
  - `/tickets/new` — Create ticket form.
  - `/tickets/:id` — Ticket detail: fields, status control, comments, inline edit form.
- **Error states**: every async action has loading/error/empty handling; API errors render inline.
- **Status control**: computes legal next states from the current status (`NEXT_STATUSES`, mirroring the backend) and renders only those buttons — invalid transitions are never offered.

## Backend Design

- **App factory**: `createApp(pool)` builds the Express app with an injected `pg.Pool`. This makes the app testable with a `pg-mem` pool and keeps DB wiring out of the route logic.
- **Entry point**: `server.ts` imports the real pool from `db.ts` and starts listening.
- **Routing**: resource routers are factory functions (`createTicketsRouter(pool)`, `createUsersRouter(pool)`) registered under `/api`.
- **Validation**: Zod schemas in `schemas.ts`, parsed at the start of each handler before any DB access.
- **State machine**: pure module `stateMachine.ts` (`canTransition`, `getValidNextStatuses`) — no side effects, trivially unit/integration-testable. Every status change goes through it.
- **Error handling**: custom error classes (`ValidationError`, `NotFoundError`, `TransitionError`) caught by a central Express error middleware that maps them to 400 / 404 / 422 and everything else to 500, always returning `{ error, details? }`.
- **Database access**: `pg` connection pool; parameterised queries (`$1, $2, …`) only — no string interpolation of user input.

## Database Design

PostgreSQL, three tables (`users`, `tickets`, `comments`) — see [data-model.md](data-model.md) for full column details. Highlights:

- `SERIAL` primary keys.
- `CHECK` constraints enforce the priority and status enums at the database level.
- Foreign keys with `ON DELETE CASCADE` on comments.
- `TIMESTAMPTZ DEFAULT now()` for timestamps.
- Indexes on `tickets.status`, `tickets.updated_at`, and `comments.ticket_id`.

Connection settings come from environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) loaded via `dotenv`. Only `.env.example` is committed.

## Validation Strategy

All input validation happens in the Express handlers using Zod:

- `CreateTicketSchema`: title (non-empty ≤255), description (non-empty), priority (enum, default Medium), assignedTo (optional positive int), createdBy (positive int).
- `UpdateTicketSchema`: partial; at least one field required.
- `StatusChangeSchema`: `{ status: enum }` — rejects invalid enum values (400) before the state machine runs.
- `CreateCommentSchema`: message (non-empty), createdBy (positive int).

FK existence (createdBy / assignedTo referencing real users) is checked with a query and surfaced as a 400. The database CHECK constraints provide a second layer of defence.

## Error Handling Strategy

| Code | Meaning                 | Example                                                                 |
| ---- | ----------------------- | ----------------------------------------------------------------------- |
| 400  | Validation error        | Missing title, invalid priority, unknown user id, invalid status filter |
| 404  | Resource not found      | Ticket id does not exist                                                |
| 422  | Business rule violation | Invalid status transition                                               |
| 500  | Unexpected server error | Uncaught exception                                                      |

Frontend: API errors surface the `error` field from the JSON body; network failures show "Could not reach the server". Errors render inline next to the relevant action.

## Testing Strategy Link

See [test-strategy.md](test-strategy.md).
