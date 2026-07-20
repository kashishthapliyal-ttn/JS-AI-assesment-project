# Support Ticket Management System

A full-stack internal support ticket tracker built for the JS AI Capability Exercise, using **Cursor** as the primary AI tool. Internal users create, update, comment on, search, and progress tickets through an enforced status state machine.

- **Frontend:** React 18 + Vite + TypeScript
- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL (via `pg`), credentials in `.env`
- **Validation:** Zod (server-side)
- **Tests:** Vitest + Supertest + pg-mem (in-memory Postgres)

## Features (Core)

- Create, list, view, and update tickets (title, description, priority, assignee)
- Change ticket status through a validated state machine
- Add comments to tickets
- Keyword search + filter by status
- Server-side validation and meaningful UI error states
- Data persists in PostgreSQL and survives restarts

## Status State Machine

```
Open ─────► In Progress ─────► Resolved ─────► Closed
  │              │
  └──► Cancelled ◄┘
```

| From        | Allowed To             |
| ----------- | ---------------------- |
| Open        | In Progress, Cancelled |
| In Progress | Resolved, Cancelled    |
| Resolved    | Closed                 |
| Closed      | (terminal)             |
| Cancelled   | (terminal)             |

Invalid transitions are rejected by the backend (HTTP 422) and never offered in the UI.

## Prerequisites

- Node.js 18+ (developed on Node 24)
- A local PostgreSQL instance (e.g. managed via pgAdmin)

## Setup

### 1. Create the database

In pgAdmin (or psql), create a database named `support_tickets`:

```sql
CREATE DATABASE support_tickets;
```

### 2. Configure backend environment

```bash
cd src/backend
copy .env.example .env      # Windows  (macOS/Linux: cp .env.example .env)
```

Edit `.env` with your local PostgreSQL credentials:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_local_password
DB_NAME=support_tickets
PORT=3001
```

> `.env` is gitignored — never commit real credentials.

### 3. Install, migrate, seed, and run the backend

```bash
cd src/backend
npm install
npm run db:setup    # applies database/schema.sql
npm run db:seed     # inserts sample users, tickets, comments
npm run dev         # starts API on http://localhost:3001
```

### 4. Run the frontend

```bash
cd src/frontend
npm install
npm run dev         # starts UI on http://localhost:5173
```

The Vite dev server proxies `/api/*` to the backend, so open **http://localhost:5173**.

## Testing

```bash
cd src/backend
npm test            # 26 integration tests (Vitest + Supertest + pg-mem)
```

Tests run against an in-memory PostgreSQL (pg-mem) using the real `database/schema.sql`, so **no live database is required** to run them.

## Project Structure

```
├── README.md, candidate-info.md, tool-workflow.md, ...   # lifecycle artifacts
├── requirements-analysis.md, acceptance-criteria.md
├── implementation-plan.md, design-notes.md
├── api-contract.md, data-model.md, ui-flow.md
├── test-strategy.md, test-results.md, debugging-notes.md
├── code-review-notes.md, review-fixes.md
├── pr-description.md, reflection.md, final-ai-usage-summary.md
├── ai-prompts/                # prompt history by lifecycle phase
├── tool-specific/cursor-workflow/   # Cursor context, spec, rules, traceability
├── .cursor/rules/             # persistent AI rules
├── database/                  # schema.sql, seed.sql, setup-notes.md
└── src/
    ├── backend/               # Express + pg API  (tests/ inside)
    └── frontend/              # React + Vite app
```

## API Overview

See [api-contract.md](api-contract.md) for full details.

| Method | Path                      | Purpose                        |
| ------ | ------------------------- | ------------------------------ |
| GET    | /api/users                | List seeded users              |
| GET    | /api/tickets?q=&status=   | List / search / filter tickets |
| POST   | /api/tickets              | Create a ticket                |
| GET    | /api/tickets/:id          | Ticket detail + comments       |
| PATCH  | /api/tickets/:id          | Update fields                  |
| PATCH  | /api/tickets/:id/status   | Change status (state machine)  |
| POST   | /api/tickets/:id/comments | Add a comment                  |

## Security Notes

- No secrets committed; credentials live only in the gitignored `.env`.
- All SQL uses parameterised queries (`$1, $2, …`) — no string interpolation of user input.
- Input validated with Zod at the API boundary; enums additionally enforced by DB CHECK constraints.
