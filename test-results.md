# Test Results

## Command

```bash
cd src/backend
npm test
```

## Summary

```
 RUN  v2.1.9 F:/personal/C1-Assignment/src/backend

 ✓ tests/stateMachine.test.ts (26 tests) 673ms

 Test Files  1 passed (1)
      Tests  26 passed (26)
   Duration  ~2.2s
```

All 26 integration tests pass. Tests run against an in-memory PostgreSQL (`pg-mem`) that applies the real `database/schema.sql`.

## Coverage by Category

### Status State Machine (14 tests)

| Test                             | Expected | Result |
| -------------------------------- | -------- | ------ |
| Open → In Progress               | 200      | PASS   |
| In Progress → Resolved           | 200      | PASS   |
| Resolved → Closed                | 200      | PASS   |
| Open → Cancelled                 | 200      | PASS   |
| In Progress → Cancelled          | 200      | PASS   |
| Open → Resolved                  | 422      | PASS   |
| Open → Closed                    | 422      | PASS   |
| In Progress → Open (reverse)     | 422      | PASS   |
| Resolved → In Progress (reverse) | 422      | PASS   |
| Resolved → Open (reverse)        | 422      | PASS   |
| Closed → any (terminal)          | 422      | PASS   |
| Cancelled → any (terminal)       | 422      | PASS   |
| Invalid status value             | 400      | PASS   |
| Non-existent ticket              | 404      | PASS   |

### Ticket Validation & CRUD (12 tests)

| Test                                          | Expected | Result |
| --------------------------------------------- | -------- | ------ |
| Create without title                          | 400      | PASS   |
| Create without description                    | 400      | PASS   |
| Create without createdBy                      | 400      | PASS   |
| Create with empty (whitespace) title          | 400      | PASS   |
| Create with non-existent createdBy            | 400      | PASS   |
| Create with valid data (defaults Open/Medium) | 201      | PASS   |
| List returns array                            | 200      | PASS   |
| Keyword search filters                        | 200      | PASS   |
| Status filter restricts                       | 200      | PASS   |
| Invalid status filter                         | 400      | PASS   |
| Add comment appears in detail                 | 201      | PASS   |
| Get non-existent ticket                       | 404      | PASS   |

## Other Verifications

| Check                       | Command                          | Result                    |
| --------------------------- | -------------------------------- | ------------------------- |
| Backend type-check          | `npx tsc --noEmit` (src/backend) | PASS (0 errors)           |
| Frontend type-check + build | `npm run build` (src/frontend)   | PASS (built successfully) |

## Manual Verification Checklist (against local PostgreSQL)

These require your local `support_tickets` DB and `.env` to be configured:

- [ ] Create a ticket via the UI; it appears in the list
- [ ] Open ticket detail; fields and comments render
- [ ] Update fields and reassign
- [ ] Add a comment; it appears immediately
- [ ] Only valid status transitions are offered; invalid ones rejected
- [ ] Keyword search and status filter work
- [ ] Stop and restart the backend; data still present
