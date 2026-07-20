# Code Review Notes

## AI-Assisted Review Summary

After the backend was implemented, I asked Cursor to review the route handlers, state machine, and validation for correctness, security, and consistency with the API contract. The review focused on:

- SQL injection safety
- Correctness of the state machine and its HTTP status codes
- Consistency of error handling
- Validation completeness (required fields, FK existence)
- Frontend/backend contract alignment

## My Review Observations

| #   | Observation                                                                                                                                                                                | Severity | Action                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------- |
| 1   | All queries use parameterised `$n` placeholders — no string interpolation of user input.                                                                                                   | —        | Confirmed good; kept.                                               |
| 2   | Status-change endpoint returned 422 for invalid transitions but I verified an invalid _enum_ value returns 400 (Zod) before the state machine runs.                                        | Info     | Confirmed both paths correct.                                       |
| 3   | `PATCH /tickets/:id` originally allowed an empty body (no-op). Added a Zod `.refine` requiring at least one field.                                                                         | Low      | Fixed in `UpdateTicketSchema`.                                      |
| 4   | FK existence for `createdBy` / `assignedTo` was only enforced by the DB; a raw FK violation would surface as a 500.                                                                        | Medium   | Added explicit existence checks returning 400 with a clear message. |
| 5   | The frontend status control could theoretically show invalid transitions. Confirmed it derives options from `NEXT_STATUSES`, mirroring the backend, so only legal transitions are offered. | Low      | Confirmed; defence-in-depth (backend still validates).              |
| 6   | `updatedAt` must change on every update. Verified it is set with `now()` inside each UPDATE statement, not in application code.                                                            | Low      | Confirmed correct.                                                  |
| 7   | Error middleware must not leak internal error details. Confirmed unexpected errors return a generic `Internal server error` and log server-side only.                                      | Medium   | Confirmed correct.                                                  |

## Changes Made After Review

- Added `.refine()` to `UpdateTicketSchema` to reject empty update payloads (Observation 3).
- Added explicit `userExists()` checks in create/update/comment routes so FK problems return 400, not 500 (Observation 4).
- Confirmed and documented that the frontend `NEXT_STATUSES` map matches the backend `stateMachine.ts` exactly (Observation 5).

See [review-fixes.md](review-fixes.md) for the concrete diffs/descriptions.

## Suggestions Rejected (and why)

| Suggestion                                               | Reason for Rejection                                                                                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Introduce an ORM (Prisma/TypeORM)                        | Overkill for a 3-table schema; raw parameterised SQL is clearer, auditable, and keeps the dependency surface small.                     |
| Add optimistic-locking (version column) on tickets       | Out of Core scope; no concurrent-editing requirement for an internal tool at this size.                                                 |
| Move the state machine into the database (triggers)      | Keeping it in a pure, testable TS module is easier to reason about and unit/integration test; DB triggers would obscure the logic.      |
| Add a generic `asyncHandler` wrapper to remove try/catch | Marginal benefit; explicit try/catch keeps each handler self-contained and readable for reviewers. Reconsider if the route count grows. |
