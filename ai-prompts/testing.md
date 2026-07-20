# AI Prompts — Testing

---

## Prompt 1 — Test strategy

**Prompt (summary):** "What is the minimum meaningful test tier for Core, and how do I test the state machine without requiring a live PostgreSQL?"

**AI response (summary):** Recommended integration tests with Supertest, and injecting a `pg-mem` in-memory Postgres pool into `createApp(pool)`, applying the real `schema.sql`.

**Accepted:** The pg-mem approach — self-contained, deterministic, exercises real SQL.

**Changed:** Nothing on approach.

**Rejected:** Requiring a live test database as the only tier — would make `npm test` fail without setup.

---

## Prompt 2 — Generate state-machine tests

**Prompt (summary):** "Write Supertest tests covering every valid transition (expect 200) and representative invalid transitions (expect 422), plus invalid enum value (400) and non-existent ticket (404)."

**AI response (summary):** Generated valid/invalid transition tests.

**Accepted:** The valid transitions and several invalid ones.

**Changed / Added:** The first pass did not loop over the terminal states. I added explicit tests that Closed and Cancelled reject ALL outgoing transitions, and added the invalid-enum (400) and 404 cases.

**Rejected:** Tests that only asserted `res.status !== 200` — too weak; I made them assert the exact code (422) and, where relevant, the error message.

---

## Prompt 3 — CRUD & validation tests

**Prompt (summary):** "Add tests for create validation (missing title/description/createdBy, whitespace title, unknown user), successful create defaults, list, keyword search, status filter, invalid filter, add-comment-appears-in-detail, and 404 detail."

**AI response (summary):** Generated the CRUD/validation suite.

**Accepted:** Most cases.

**Changed:** Made the keyword-search test create two tickets and assert only the matching one returns, so it genuinely proves filtering rather than passing trivially.

---

## Prompt 4 — Fixing the pg-mem failure

**Prompt (summary):** "All tests fail with `function pg_get_serial_sequence does not exist`. Why, and how do I fix it while keeping the production seed correct?"

**AI response (summary):** Explained pg-mem doesn't implement that function; the `setval` was only needed for real Postgres and unnecessary in the test seed (fixed user IDs). Suggested removing it from the test helper only.

**Accepted:** Removed `setval` from `tests/helpers/testDb.ts`; kept it in `database/seed.sql`. Result: 26/26 passing.
