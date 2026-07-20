# Test Strategy

## Test Scope

This project implements the mandatory Core test tier: **integration tests** proving the status state machine and the core ticket/validation flows. Tests exercise the full API layer (HTTP request → Express route → Zod validation → state machine → SQL → HTTP response).

## Database Strategy for Tests

The app is built with a `createApp(pool)` factory that accepts an injected `pg` connection pool. Tests inject a **`pg-mem`** pool — an in-memory PostgreSQL emulation — after applying the real `database/schema.sql`. This means:

- `npm test` runs with **no external database required**.
- The same SQL that runs against real PostgreSQL runs against pg-mem, so the tests validate real query behaviour, constraints, and the state machine.
- Each test gets a fresh in-memory database (`beforeEach`), guaranteeing isolation.

Trade-off: pg-mem implements most but not all Postgres features (e.g. `pg_get_serial_sequence` is unsupported, so it is only used in the production seed script, not in tests). This is documented and acceptable for the Core state-machine test tier.

## Integration Tests (Mandatory)

**Framework:** Vitest + Supertest  
**Location:** `src/backend/tests/stateMachine.test.ts`  
**Helper:** `src/backend/tests/helpers/testDb.ts` (creates pg-mem pool + schema + seeded users)

### State machine coverage

**Valid transitions (expect 200, status updated):**

- Open → In Progress
- Open → Cancelled
- In Progress → Resolved
- In Progress → Cancelled
- Resolved → Closed

**Invalid transitions (expect 422):**

- Open → Resolved, Open → Closed (skips)
- In Progress → Open, Resolved → In Progress, Resolved → Open (reverse)
- Closed → any (terminal)
- Cancelled → any (terminal)

**Other status cases:**

- Invalid status value → 400
- Non-existent ticket → 404

### Ticket / validation coverage

- Create without title / description / createdBy → 400
- Create with empty (whitespace) title → 400
- Create referencing non-existent user → 400
- Create with valid data → 201 (defaults: status Open, priority Medium)
- List returns array
- Keyword search filters correctly
- Status filter restricts results; invalid status filter → 400
- Add comment → 201 and appears in ticket detail
- Get non-existent ticket → 404

Total: **26 tests**, all passing.

## What Is Not Covered and Why

| Test type                                | Status       | Reason                                                                                |
| ---------------------------------------- | ------------ | ------------------------------------------------------------------------------------- |
| Frontend unit / component tests          | Not included | Stretch tier                                                                          |
| End-to-end (Playwright / Cypress)        | Not included | Stretch tier                                                                          |
| Tests against a live PostgreSQL instance | Not included | pg-mem gives self-contained, deterministic runs; a live DB test tier would be Stretch |
| Performance / load tests                 | Not included | Out of scope for a local exercise                                                     |
| Auth tests                               | Not included | Auth is Stretch-only                                                                  |

## Running Tests

```bash
cd src/backend
npm test
```

Expected: `Tests  26 passed (26)`.

## AI Usage in Testing

- Cursor generated the initial Supertest scaffold and the pg-mem helper.
- I reviewed each invalid-transition case to confirm it asserts 422 (not 400/500) and added the terminal-state loops (Closed/Cancelled) that the first generation omitted.
- I diagnosed and fixed the `pg_get_serial_sequence` incompatibility by removing the unneeded `setval` from the test seed (documented in debugging-notes.md).
- All tests were run and their output validated before acceptance.
