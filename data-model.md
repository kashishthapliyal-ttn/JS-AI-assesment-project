# Data Model

## Database: PostgreSQL

Columns use `snake_case` (Postgres convention). The API serialises them to `camelCase` using `SELECT ... AS "camelCase"` aliases, so the JSON contract stays camelCase.

## Entity Relationship

```
users
  id (PK, SERIAL)
  name
  email (UNIQUE)
  role
     │  created_by (FK, NOT NULL)
     │  assigned_to (FK, nullable)
     ▼
tickets
  id (PK, SERIAL)
  title (NOT NULL)
  description (NOT NULL)
  priority  [Low | Medium | High]  (CHECK)
  status    [Open | In Progress | Resolved | Closed | Cancelled] (CHECK)
  assigned_to → users.id (nullable)
  created_by  → users.id (NOT NULL)
  created_at (TIMESTAMPTZ)
  updated_at (TIMESTAMPTZ)
     │  ticket_id (FK, ON DELETE CASCADE)
     ▼
comments
  id (PK, SERIAL)
  ticket_id → tickets.id (CASCADE DELETE)
  message (NOT NULL)
  created_by → users.id (NOT NULL)
  created_at (TIMESTAMPTZ)
```

## Field Details

### users

| Column | Type   | Constraints               | API field |
| ------ | ------ | ------------------------- | --------- |
| id     | SERIAL | PK                        | id        |
| name   | TEXT   | NOT NULL                  | name      |
| email  | TEXT   | NOT NULL, UNIQUE          | email     |
| role   | TEXT   | NOT NULL, DEFAULT 'agent' | role      |

### tickets

| Column      | Type        | Constraints                                            | API field   |
| ----------- | ----------- | ------------------------------------------------------ | ----------- |
| id          | SERIAL      | PK                                                     | id          |
| title       | TEXT        | NOT NULL (max 255 via Zod)                             | title       |
| description | TEXT        | NOT NULL                                               | description |
| priority    | TEXT        | NOT NULL, DEFAULT 'Medium', CHECK IN (Low,Medium,High) | priority    |
| status      | TEXT        | NOT NULL, DEFAULT 'Open', CHECK IN (5 statuses)        | status      |
| assigned_to | INTEGER     | FK users(id), NULLABLE                                 | assignedTo  |
| created_by  | INTEGER     | FK users(id), NOT NULL                                 | createdBy   |
| created_at  | TIMESTAMPTZ | NOT NULL, DEFAULT now()                                | createdAt   |
| updated_at  | TIMESTAMPTZ | NOT NULL, DEFAULT now()                                | updatedAt   |

### comments

| Column     | Type        | Constraints                      | API field |
| ---------- | ----------- | -------------------------------- | --------- |
| id         | SERIAL      | PK                               | id        |
| ticket_id  | INTEGER     | FK tickets(id) ON DELETE CASCADE | ticketId  |
| message    | TEXT        | NOT NULL                         | message   |
| created_by | INTEGER     | FK users(id), NOT NULL           | createdBy |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now()          | createdAt |

## Status Enum

```
Open → In Progress → Resolved → Closed
 └─────────────────────────────→ Cancelled
              └────────────────→ Cancelled
```

Terminal states (no outgoing transitions): **Closed**, **Cancelled**

## Seed Data

4 users pre-seeded (fixed IDs):

| id  | name          | email             | role  |
| --- | ------------- | ----------------- | ----- |
| 1   | Alice Johnson | alice@example.com | admin |
| 2   | Bob Smith     | bob@example.com   | agent |
| 3   | Carol White   | carol@example.com | agent |
| 4   | Dave Brown    | dave@example.com  | agent |

3 sample tickets + 4 comments seeded for demo purposes.

## Design Decisions

- **TIMESTAMPTZ + now()**: timezone-aware timestamps; `updated_at` is set to `now()` inside each UPDATE statement so it is accurate regardless of application clock.
- **CHECK constraints on priority/status**: the database itself rejects out-of-enum values, giving defence in depth alongside Zod validation at the API boundary.
- **No ORM**: direct parameterised SQL via `pg` keeps queries explicit and auditable and avoids ORM overhead for a small schema.
- **CASCADE DELETE on comments**: deleting a ticket removes its comments atomically, preventing orphaned rows.
- **snake_case columns, camelCase API**: idiomatic on both sides; the translation happens once in the SELECT aliases.
