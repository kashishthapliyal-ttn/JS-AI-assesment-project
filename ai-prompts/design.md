# AI Prompts — Design

---

## Prompt 1 — Data model

**Prompt (summary):** "Design the PostgreSQL schema for users, tickets, comments per the entities in the brief. Use SERIAL PKs, CHECK constraints for the priority and status enums, foreign keys, ON DELETE CASCADE for comments, and TIMESTAMPTZ timestamps."

**AI response (summary):** Produced `CREATE TABLE` statements with the requested constraints and indexes.

**Accepted:** Table structure, CHECK constraints, cascade on comments, indexes on status/updated_at/ticket_id.

**Changed:** Standardised on snake_case columns with camelCase aliases in the API SELECTs (idiomatic Postgres, clean JSON contract).

**Rejected:** Postgres `ENUM` types — used TEXT + CHECK instead for simpler migrations and easier changes.

---

## Prompt 2 — API contract

**Prompt (summary):** "Define the REST endpoints, request/response shapes, validation rules, and error codes. Separate field updates from status changes."

**AI response (summary):** Listed the 7 endpoints with JSON shapes and error responses.

**Accepted:** Endpoint set and separation of `PATCH /:id` (fields) from `PATCH /:id/status` (state machine).

**Changed:** Standardised all errors to `{ error, details? }`; fixed status codes (400 validation, 404 not found, 422 transition).

**Rejected:** A single mega-PATCH handling both fields and status — kept them separate so the state machine has one clear entry point.

---

## Prompt 3 — Architecture / testability

**Prompt (summary):** "How should I structure the Express app so I can inject a test database?"

**AI response (summary):** Recommended a `createApp(pool)` factory and router factories that receive the pool, so tests can inject a pg-mem pool.

**Accepted:** The factory pattern for app and routers — this is what enabled self-contained pg-mem tests.

**Changed:** Nothing significant.

**Rejected:** A global singleton pool imported directly by routes (harder to test).
