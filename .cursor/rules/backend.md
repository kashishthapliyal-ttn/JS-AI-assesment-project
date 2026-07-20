---
description: Backend conventions for Express + TypeScript + PostgreSQL
globs: src/backend/**
---

# Backend Rules

## Route Handler Pattern

1. Parse and validate request body/params with Zod FIRST (before any DB access).
2. If Zod parse fails, throw a ValidationError with the ZodError details.
3. Call business logic / state machine checks.
4. Execute DB queries using prepared statements.
5. Return the result.

## Error Classes

Use these custom error classes from `src/errors.ts`:

- `ValidationError(message, details)` → caught by middleware → 400
- `NotFoundError(message)` → caught by middleware → 404
- `TransitionError(message)` → caught by middleware → 422

Do NOT throw plain Error objects for known error cases.

## Database

- Routers are factory functions that receive the `pg` Pool: `createTicketsRouter(pool)`
- Use parameterised queries only: `pool.query('SELECT ... WHERE id = $1', [id])`
- Never concatenate user input directly into SQL strings
- DB columns are snake_case; alias to camelCase in SELECT (`created_at AS "createdAt"`)
- Connection settings come from `.env` via dotenv; never hardcode credentials

## State Machine

- Always call `canTransition(from, to)` from `src/stateMachine.ts` before updating status
- If canTransition returns false, throw `new TransitionError(...)`

## Validation Schemas

- All Zod schemas live in `src/schemas.ts`
- Import and use them in route handlers; do not define inline schemas
