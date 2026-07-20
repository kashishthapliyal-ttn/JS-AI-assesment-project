# Feature Specification — Support Ticket Management System (Core)

## Entities

### User (seeded only — no management UI)

- id, name, email, role (agent | admin)
- 4 users pre-seeded in `database/seed.ts`

### Ticket

- id, title (required), description (required), priority (Low|Medium|High, default Medium)
- status (Open|In Progress|Resolved|Closed|Cancelled, default Open)
- assignedTo (nullable FK → users.id), createdBy (required FK → users.id)
- createdAt, updatedAt (TIMESTAMPTZ from Postgres `now()`)

### Comment

- id, ticketId (FK → tickets.id, CASCADE DELETE), message (required)
- createdBy (required FK → users.id), createdAt

## Features (Core — all mandatory)

1. **Create ticket** — POST /api/tickets — title, description required; priority optional; assignee optional
2. **List tickets** — GET /api/tickets — returns all; supports `?q=` keyword and `?status=` filter
3. **Ticket detail** — GET /api/tickets/:id — returns ticket + all comments
4. **Update fields** — PATCH /api/tickets/:id — title, description, priority, assignedTo (partial)
5. **Change status** — PATCH /api/tickets/:id/status — validated by state machine; 422 on invalid
6. **Add comment** — POST /api/tickets/:id/comments — message + createdBy required
7. **Persist data** — PostgreSQL, survives restart
8. **Validate inputs** — Zod at route boundary, 400 on failure
9. **Error states in UI** — loading, error, empty handled in React components

## Status State Machine

```
Open ──────► In Progress ──► Resolved ──► Closed
  │               │
  └──────────────►┴──────────────────────► Cancelled
```

Enforced in `src/backend/src/stateMachine.ts`. All other transitions → 422.

## Mandatory Tests

Integration tests in `tests/` (Vitest + Supertest) must:

- Verify each valid transition returns 200 with correct new status
- Verify representative invalid transitions return 422
- Verify create-ticket validation returns 400 for missing required fields
- All pass with `npm test` from `src/backend/`

## Out of Scope (Core)

- Authentication / login / logout
- User management UI
- Pagination, sorting options beyond default (updatedAt DESC)
- Ticket deletion
- Comment editing / deletion
- File attachments
