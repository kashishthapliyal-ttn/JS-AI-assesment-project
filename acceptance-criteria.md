# Acceptance Criteria

## Core Features

- [ ] AC-01: A user can create a ticket via the UI with title, description, priority, and optional assignee. The ticket appears in the list after creation.
- [ ] AC-02: The ticket list loads all tickets from the database on page load.
- [ ] AC-03: A user can open a ticket detail view showing all fields, current status, and all comments.
- [ ] AC-04: A user can update ticket fields (title, description, priority, assignedTo) from the detail view.
- [ ] AC-05: A user can add a comment to a ticket from the detail view; the comment appears immediately.
- [ ] AC-06: Status changes follow the defined state machine: Open→InProgress, InProgress→Resolved, Resolved→Closed, Open→Cancelled, InProgress→Cancelled. All other transitions are rejected.
- [ ] AC-07: Keyword search filters the ticket list to tickets whose title or description contains the search term (case-insensitive).
- [ ] AC-08: Status filter restricts the list to tickets with the selected status value.
- [ ] AC-09: Data persists after stopping and restarting the backend server.

## Validation

- [ ] AC-10: Creating a ticket without a title returns a 400 response with a descriptive error message.
- [ ] AC-11: Creating a ticket without a description returns a 400 response.
- [ ] AC-12: Attempting an invalid status transition returns a 422 response with a descriptive error message.
- [ ] AC-13: Assigning a ticket to a non-existent user ID returns a 400 response.
- [ ] AC-14: Filtering by an invalid status value returns a 400 response.

## Error Handling

- [ ] AC-15: The frontend shows a meaningful error message when a create or update action fails.
- [ ] AC-16: The frontend shows a meaningful error message when an invalid status transition is attempted.
- [ ] AC-17: Requesting a ticket that does not exist returns a 404 response.
- [ ] AC-18: The frontend shows a 404-style state when navigating to a non-existent ticket detail.

## Testing

- [ ] AC-19: Integration test: each valid status transition (Open→InProgress, InProgress→Resolved, Resolved→Closed, Open→Cancelled, InProgress→Cancelled) succeeds with 200 and the new status in the response.
- [ ] AC-20: Integration test: representative invalid transitions (e.g. Open→Resolved, Resolved→Open, Closed→InProgress) are rejected with 422.
- [ ] AC-21: Integration test: creating a ticket without a title returns 400.
- [ ] AC-22: All integration tests pass with `npm test`.

## Documentation

- [ ] AC-23: README contains all steps needed to run the project from scratch (clone, install, db setup, dev server).
- [ ] AC-24: No secrets, credentials, or `.env` files are committed to the repository.
- [ ] AC-25: `database/setup-notes.md` explains the schema, how to run seed data, and how to reset the database.
