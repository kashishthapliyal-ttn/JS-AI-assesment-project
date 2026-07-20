# API Contract

Base path: `/api`  
Content-Type: `application/json`

All error responses follow the shape:

```json
{ "error": "Human-readable message", "details": {} }
```

`details` is optional and present for validation errors (field-level messages).

---

## Users

### GET /api/users

**Purpose:** List all seeded users (used to populate assignee dropdowns).

**Response 200:**

```json
[{ "id": 1, "name": "Alice", "email": "alice@example.com", "role": "agent" }]
```

---

## Tickets

### GET /api/tickets

**Purpose:** List all tickets with optional keyword search and status filter.

**Query params:**

- `q` (optional) — keyword, matched case-insensitively against `title` OR `description`.
- `status` (optional) — one of `Open | In Progress | Resolved | Closed | Cancelled`.

**Response 200:**

```json
[
  {
    "id": 1,
    "title": "Login broken",
    "description": "Cannot log in with correct credentials",
    "priority": "High",
    "status": "Open",
    "assignedTo": 2,
    "assignedToName": "Bob",
    "createdBy": 1,
    "createdByName": "Alice",
    "createdAt": "2026-07-20T10:00:00.000Z",
    "updatedAt": "2026-07-20T10:00:00.000Z"
  }
]
```

**Validation errors:**

- `status` not a valid enum value → 400 `{ "error": "Invalid status value" }`

---

### POST /api/tickets

**Purpose:** Create a new ticket.

**Request body:**

```json
{
  "title": "string (required, non-empty)",
  "description": "string (required, non-empty)",
  "priority": "Low | Medium | High (optional, default Medium)",
  "assignedTo": "integer (optional)",
  "createdBy": "integer (required)"
}
```

**Response 201:**

```json
{ "id": 5, "title": "...", "status": "Open", ... }
```

**Validation errors (400):**

- Missing or empty `title`
- Missing or empty `description`
- Missing `createdBy`
- `priority` not in enum
- `assignedTo` or `createdBy` references non-existent user → 400

---

### GET /api/tickets/:id

**Purpose:** Get ticket detail including all comments.

**Response 200:**

```json
{
  "id": 1,
  "title": "...",
  "description": "...",
  "priority": "High",
  "status": "Open",
  "assignedTo": 2,
  "assignedToName": "Bob",
  "createdBy": 1,
  "createdByName": "Alice",
  "createdAt": "...",
  "updatedAt": "...",
  "comments": [
    {
      "id": 1,
      "ticketId": 1,
      "message": "Looked into this, updating status.",
      "createdBy": 2,
      "createdByName": "Bob",
      "createdAt": "..."
    }
  ]
}
```

**Errors:**

- Ticket not found → 404 `{ "error": "Ticket not found" }`

---

### PATCH /api/tickets/:id

**Purpose:** Update ticket fields (title, description, priority, assignedTo). Does NOT change status (use the /status endpoint).

**Request body (all fields optional):**

```json
{
  "title": "string",
  "description": "string",
  "priority": "Low | Medium | High",
  "assignedTo": "integer | null"
}
```

**Response 200:** Updated ticket object (same shape as GET /api/tickets/:id, without comments).

**Errors:**

- Ticket not found → 404
- Validation error → 400
- `assignedTo` references non-existent user → 400

---

### PATCH /api/tickets/:id/status

**Purpose:** Transition ticket status through the state machine.

**Request body:**

```json
{ "status": "In Progress" }
```

**Response 200:**

```json
{ "id": 1, "status": "In Progress", ... }
```

**Errors:**

- Ticket not found → 404
- Invalid status value (not in enum) → 400
- Transition not allowed by state machine → 422 `{ "error": "Cannot transition from Open to Resolved" }`

---

## Comments

### POST /api/tickets/:id/comments

**Purpose:** Add a comment to a ticket.

**Request body:**

```json
{
  "message": "string (required, non-empty)",
  "createdBy": "integer (required)"
}
```

**Response 201:**

```json
{
  "id": 3,
  "ticketId": 1,
  "message": "Investigating now.",
  "createdBy": 2,
  "createdByName": "Bob",
  "createdAt": "..."
}
```

**Errors:**

- Ticket not found → 404
- Validation error → 400

---

## Status State Machine

Valid transitions:

| From        | To          |
| ----------- | ----------- |
| Open        | In Progress |
| Open        | Cancelled   |
| In Progress | Resolved    |
| In Progress | Cancelled   |
| Resolved    | Closed      |

All other transitions are rejected with 422.
