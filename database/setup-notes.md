# Database Setup Notes

## Technology Choice

**PostgreSQL** accessed from Node via the `pg` (node-postgres) driver.

**Why PostgreSQL?**

- A production-grade relational database with strong constraint support (CHECK, foreign keys, UNIQUE).
- Runs locally and is commonly managed through pgAdmin.
- Data is fully persistent on disk and survives application restarts.
- `pg` is the de-facto standard, well-maintained Node client with connection pooling.

## Credentials & Environment Variables

Connection settings are read from environment variables via `dotenv`. **No credentials are committed** — only `.env.example` is tracked.

1. Copy the example file:
   ```bash
   cd src/backend
   copy .env.example .env      # Windows
   # or: cp .env.example .env   # macOS/Linux
   ```
2. Edit `.env` with your local PostgreSQL credentials:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_local_password
   DB_NAME=support_tickets
   PORT=3001
   ```

The `.env` file is listed in `.gitignore` and must never be committed.

## Create the Database (pgAdmin or psql)

The application does not create the database itself — create it once first.

**Using pgAdmin:** right-click Databases → Create → Database → name it `support_tickets`.

**Using psql:**

```sql
CREATE DATABASE support_tickets;
```

## Apply Schema and Seed Data

From the `src/backend/` directory:

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Create tables (reads database/schema.sql)
npm run db:setup

# 3. Insert sample data (reads database/seed.sql)
npm run db:seed
```

## Schema File

`database/schema.sql` — `CREATE TABLE IF NOT EXISTS` for:

- `users` — id (SERIAL PK), name, email (UNIQUE), role
- `tickets` — id, title, description, priority (CHECK), status (CHECK), assigned_to (FK), created_by (FK), created_at, updated_at (TIMESTAMPTZ)
- `comments` — id, ticket_id (FK, ON DELETE CASCADE), message, created_by (FK), created_at

Indexes are created on `tickets.status`, `tickets.updated_at`, and `comments.ticket_id`.

> Note: database columns use `snake_case` (Postgres convention). The API serialises them to `camelCase` via `SELECT ... AS "camelCase"` aliases.

## Seed Data File

`database/seed.sql` — idempotent inserts (`ON CONFLICT (id) DO NOTHING`) followed by `setval(...)` to keep the SERIAL sequences in sync after the fixed-id inserts.

| Table    | Records                              |
| -------- | ------------------------------------ |
| users    | 4 (Alice, Bob, Carol, Dave)          |
| tickets  | 3 sample tickets in various statuses |
| comments | 4 sample comments                    |

## Resetting the Database

To start fresh, drop and recreate the tables (or the whole database) in pgAdmin, then re-run `npm run db:setup` and `npm run db:seed`. A quick reset via psql:

```sql
DROP TABLE IF EXISTS comments, tickets, users CASCADE;
```

## Testing Without a Live Database

Integration tests use `pg-mem` (an in-memory PostgreSQL emulation) and apply the same `database/schema.sql`. This means `npm test` runs with **no external database required** while still exercising the real SQL and route logic. See [../test-strategy.md](../test-strategy.md).
