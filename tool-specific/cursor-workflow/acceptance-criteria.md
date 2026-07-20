# Acceptance Criteria — Cursor Workflow Traceability

This file maps each Core acceptance criterion to the spec section and implementation file it traces through. Used to verify spec → implementation traceability.

| AC       | Description                   | Spec Reference                                               | Implementation                                                                      |
| -------- | ----------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| AC-01    | Create ticket via UI          | spec.md F-01, api-contract.md POST /api/tickets              | src/backend/src/routes/tickets.ts, src/frontend/src/components/CreateTicketForm.tsx |
| AC-02    | List all tickets from DB      | spec.md F-02, api-contract.md GET /api/tickets               | src/backend/src/routes/tickets.ts, src/frontend/src/pages/TicketList.tsx            |
| AC-03    | Ticket detail view            | spec.md F-03, api-contract.md GET /api/tickets/:id           | src/backend/src/routes/tickets.ts, src/frontend/src/pages/TicketDetail.tsx          |
| AC-04    | Update ticket fields          | spec.md F-04, api-contract.md PATCH /api/tickets/:id         | src/backend/src/routes/tickets.ts, src/frontend/src/components/EditTicketForm.tsx   |
| AC-05    | Add comments                  | spec.md F-06, api-contract.md POST /api/tickets/:id/comments | src/backend/src/routes/tickets.ts, src/frontend/src/components/Comments.tsx         |
| AC-06    | Status state machine enforced | spec.md § Status State Machine                               | src/backend/src/stateMachine.ts, src/backend/src/routes/tickets.ts                  |
| AC-07    | Keyword search                | spec.md F-02, api-contract.md GET ?q=                        | src/backend/src/routes/tickets.ts, src/frontend/src/pages/TicketList.tsx            |
| AC-08    | Status filter                 | spec.md F-02, api-contract.md GET ?status=                   | src/backend/src/routes/tickets.ts, src/frontend/src/pages/TicketList.tsx            |
| AC-09    | Data persists after restart   | spec.md F-07, data-model.md                                  | database/schema.sql, src/backend/src/db.ts                                          |
| AC-19–22 | Integration tests pass        | test-strategy.md                                             | tests/stateMachine.test.ts, tests/tickets.test.ts                                   |

## How Cursor Was Used for Traceability

Each implementation prompt referenced the spec document explicitly:

- "Implement the status change route per api-contract.md § PATCH /api/tickets/:id/status and use the canTransition function from stateMachine.ts."
- "Write integration tests per test-strategy.md covering all valid and invalid transitions."

This ensures that if the spec changes, the impact on implementation is traceable.
