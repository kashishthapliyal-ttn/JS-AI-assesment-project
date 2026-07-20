# PR Description

## Summary

Implements the Core Support Ticket Management System: a full-stack app (React + Express + PostgreSQL, all TypeScript) letting internal users create, update, comment on, search, and progress support tickets through an enforced status state machine. Includes the full set of AI-workflow lifecycle artifacts.

## Features Implemented

- Create / list / view / update tickets (title, description, priority, assignee)
- Status changes via a validated state machine (invalid transitions rejected with 422)
- Comments on tickets
- Keyword search + status filter
- Server-side Zod validation and meaningful UI error/loading/empty states
- Seeded users (no user-management UI, per Core scope)

## Technical Changes

### Backend (`src/backend`)

- Express app built with a `createApp(pool)` factory for testability
- `pg` connection pool; credentials loaded from `.env` via `dotenv`
- Resource routers as factories: `createUsersRouter`, `createTicketsRouter`
- Pure `stateMachine.ts` module (`canTransition`, `getValidNextStatuses`)
- Zod schemas for all inputs; central error middleware mapping custom errors to 400/404/422/500
- Parameterised SQL only; snake_case columns aliased to camelCase in responses

### Frontend (`src/frontend`)

- React 18 + Vite + React Router
- Pages: ticket list (debounced search + status filter), create form, detail view
- Status control renders only legal next transitions (mirrors backend)
- Single API client (`api/client.ts`) with structured error handling

## Database Changes

- PostgreSQL schema: `users`, `tickets`, `comments` (SERIAL PKs, CHECK constraints on priority/status enums, FKs, `ON DELETE CASCADE` on comments, TIMESTAMPTZ timestamps)
- `database/schema.sql` (migration) + `database/seed.sql` (idempotent seed: 4 users, 3 tickets, 4 comments)
- `db:setup` and `db:seed` npm scripts

## Testing Done

- 26 integration tests (Vitest + Supertest) run against in-memory `pg-mem`, covering all valid/invalid state transitions, validation, search/filter, comments, and 404 paths — all passing
- Backend `tsc --noEmit`: 0 errors
- Frontend `npm run build`: success

## AI Usage Summary

Cursor was used across the lifecycle: requirement analysis, spec/design docs, code generation (one module at a time against the spec), test generation and review, debugging (native-build, bundler resolution, pg-mem incompatibility), and code review. Prompt history is under `ai-prompts/`. Persistent context is set via `.cursor/rules/` and `tool-specific/cursor-workflow/`.

## Screenshots / Demo Notes

Run backend (`npm run dev`) and frontend (`npm run dev`), then open http://localhost:5173. The seeded data provides three tickets in Open / In Progress / Resolved states to demonstrate the state machine.

## Known Limitations

- No authentication (Core scope; auth is Stretch)
- No pagination or multi-field sorting (default sort: `updated_at DESC`)
- Comments are append-only (no edit/delete)
- Tests use pg-mem, which emulates most but not all Postgres features

## Future Improvements

- Add authentication + role-based authorization (Stretch)
- Add unit tests for the state machine and edge-case/failure tiers
- Add filter by priority/assignee, sorting, and pagination
- Add OpenAPI/Swagger docs and a Docker + CI setup
