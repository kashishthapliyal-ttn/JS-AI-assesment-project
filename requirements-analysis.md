# Requirement Analysis

## Selected Project Option

Support Ticket Management System (Core)

## My Understanding (in my own words)

This is an internal support ticket tracker — not a customer-facing system. A small set of seeded users (no registration flow needed) can create tickets for issues that need resolution, update those tickets, leave comments, and move them through a defined lifecycle. The key engineering challenge is the status state machine: not all status changes are legal, and both the backend and frontend must enforce this clearly.

The system must persist data to a database so that nothing is lost on restart. It must validate input at the server boundary and surface meaningful errors in the UI.

## Functional Requirements

### Ticket Management

- FR-01: A user can create a ticket with title, description, priority, and assignee.
- FR-02: A user can view a list of all tickets.
- FR-03: A user can open a ticket detail view showing all fields and comments.
- FR-04: A user can update ticket fields: title, description, priority, assignedTo.
- FR-05: A user can change a ticket's status only through valid transitions (see state machine).
- FR-06: Invalid status transitions must be rejected by the backend with a clear error.
- FR-07: A user can add comments to a ticket.

### Search & Filter

- FR-08: A user can search tickets by keyword (matches title or description).
- FR-09: A user can filter tickets by status.

### Data & Persistence

- FR-10: All ticket and comment data persists across application restarts.
- FR-11: Users are pre-seeded; no user management UI is required.

### Validation & Errors

- FR-12: Required fields (ticket title, description) must be validated at the backend.
- FR-13: Invalid input must be rejected with a 400 response and a descriptive message.
- FR-14: The frontend must display meaningful error states (not just generic failures).

## Non-Functional Requirements

- NFR-01: Backend must use Node.js + Express with TypeScript.
- NFR-02: Frontend must use React with TypeScript.
- NFR-03: Database must be PostgreSQL (local instance managed via pgAdmin); data survives restart.
- NFR-04: No secrets committed to the repository.
- NFR-05: A README with setup instructions runnable from scratch.
- NFR-06: Integration tests for the state machine must pass.

## Assumptions

- ASM-01: "Internal users" means a fixed set of seeded users; no authentication or registration is required for Core.
- ASM-02: "Keyword search" matches against ticket title and description (case-insensitive).
- ASM-03: "Status filter" allows filtering by a single status value at a time (e.g. `?status=Open`).
- ASM-04: Comments are append-only; no edit or delete comment feature is required for Core.
- ASM-05: A ticket's `createdBy` and `assignedTo` reference user IDs from the seeded user set.
- ASM-06: Priority values are: Low, Medium, High (a fixed enum).
- ASM-07: Status values are: Open, In Progress, Resolved, Closed, Cancelled.

## Clarifications (questions for a product owner)

- CLR-01: Should keyword search be AND (all keywords must match) or OR (any keyword matches)? → Assumed: OR (any keyword in title or description).
- CLR-02: Can a Resolved ticket be re-opened? → The spec is silent; the state machine shows no reverse path, so assumed no.
- CLR-03: Can a Cancelled ticket be re-opened? → Same reasoning — assumed no. Cancelled is a terminal state.
- CLR-04: Should listing tickets have a default sort order? → Assumed: most recently updated first (`updatedAt DESC`).
- CLR-05: Is it valid for a ticket to have no assignee? → Assumed yes — `assignedTo` is optional at creation; can be assigned later.

## Edge Cases

- EC-01: Attempting to transition a Closed or Cancelled ticket to any other status — must be rejected.
- EC-02: Creating a ticket with no title — must be rejected with a validation error.
- EC-03: Assigning a ticket to a user ID that does not exist in the seeded users — should be rejected.
- EC-04: Adding a comment to a ticket that does not exist — must return 404.
- EC-05: Patching a ticket that does not exist — must return 404.
- EC-06: Search with an empty query string — should return all tickets (same as no filter).
- EC-07: Status filter value that is not a valid status enum — should return 400.
