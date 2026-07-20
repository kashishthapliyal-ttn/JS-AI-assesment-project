# UI Flow

## Page Map

```
/ (Ticket List)
  ├── [+ New Ticket] → /tickets/new
  └── [Ticket row click] → /tickets/:id

/tickets/new (Create Form)
  └── [Submit] → redirect to /tickets/:id (new ticket)
  └── [Cancel] → /

/tickets/:id (Ticket Detail)
  ├── [Edit fields] → inline edit form → PATCH /api/tickets/:id
  ├── [Change status] → status control → PATCH /api/tickets/:id/status
  ├── [Add comment] → comment form → POST /api/tickets/:id/comments
  └── [Back to list] → /
```

## Ticket List Page (`/`)

**Layout:**

- Header bar: "Support Tickets" title, "+ New Ticket" button.
- Filter bar: keyword search input (debounced), status dropdown (All / Open / In Progress / Resolved / Closed / Cancelled).
- Ticket table/card list: title, priority badge, status badge, assignee, created date.
- Empty state: "No tickets found" when list is empty.
- Loading state: skeleton or spinner while fetching.
- Error state: "Failed to load tickets. Try again." with retry button.

**Interactions:**

- Typing in search box → updates `?q=` query param → re-fetches.
- Selecting status → updates `?status=` query param → re-fetches.
- Clicking a row → navigates to `/tickets/:id`.

## Create Ticket Page (`/tickets/new`)

**Fields:**

- Title (text input, required)
- Description (textarea, required)
- Priority (select: Low / Medium / High, default Medium)
- Assignee (select: populated from `GET /api/users`, optional)
- Created By (select: populated from `GET /api/users`, required)

**States:**

- Submitting: button shows "Creating…", inputs disabled.
- Validation error: inline field-level error messages from API response.
- Success: redirect to new ticket detail.

## Ticket Detail Page (`/tickets/:id`)

**Layout (read mode):**

- Ticket header: title, priority badge, status badge.
- Meta row: Created by, Assigned to, Created at, Updated at.
- Description block.
- Status control: current status displayed; action buttons for each valid next state.
- Edit button: switches to edit mode.
- Comments section: list of existing comments, "Add a comment" form at the bottom.

**Edit mode (inline):**

- Title, description, priority, assignee become editable.
- "Save" / "Cancel" buttons.
- Save calls PATCH /api/tickets/:id; success returns to read mode.

**Status control:**

- Renders only valid next-state buttons based on current status.
  - Open: [Start → In Progress] [Cancel ticket]
  - In Progress: [Resolve] [Cancel ticket]
  - Resolved: [Close]
  - Closed / Cancelled: shows "This ticket is closed/cancelled." (no actions)
- On click: calls PATCH /api/tickets/:id/status; updates displayed status on success.
- On API error (422): shows error message inline.

**Comment form:**

- Message textarea + "Created By" selector + "Post Comment" button.
- Posted comment appears at bottom of comments list immediately on success.

## Error / Loading States

| Scenario                  | UI Response                                          |
| ------------------------- | ---------------------------------------------------- |
| Loading ticket list       | Spinner / skeleton cards                             |
| Loading ticket detail     | Spinner                                              |
| API error on load         | Error banner with retry button                       |
| Form submission error     | Inline error near the submit button                  |
| Invalid status transition | Inline error below status control                    |
| Ticket not found          | "Ticket not found" page with link back               |
| Network offline           | "Could not reach the server. Check your connection." |
