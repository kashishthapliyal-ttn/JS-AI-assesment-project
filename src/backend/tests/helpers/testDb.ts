import fs from "node:fs";
import path from "node:path";
import { newDb, IMemoryDb } from "pg-mem";
import type { Pool } from "pg";

export interface TestContext {
  pool: Pool;
  mem: IMemoryDb;
}

/**
 * Creates an in-memory PostgreSQL database (pg-mem) for integration tests.
 * Applies the real database/schema.sql and seeds the 4 baseline users.
 * Returns a pg-compatible Pool that can be injected into createApp().
 */
export function createTestContext(): TestContext {
  const mem = newDb();

  const schemaPath = path.join(
    __dirname,
    "..",
    "..",
    "..",
    "..",
    "database",
    "schema.sql",
  );
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  mem.public.none(schemaSql);

  mem.public.none(`
    INSERT INTO users (id, name, email, role) VALUES
      (1, 'Alice Johnson', 'alice@example.com', 'admin'),
      (2, 'Bob Smith',     'bob@example.com',   'agent'),
      (3, 'Carol White',   'carol@example.com', 'agent'),
      (4, 'Dave Brown',    'dave@example.com',  'agent');
  `);

  const pgAdapter = mem.adapters.createPg();
  const pool = new pgAdapter.Pool() as unknown as Pool;

  return { pool, mem };
}

/** Insert a ticket directly (bypassing the API) and return its id. */
export function insertTicket(mem: IMemoryDb, status = "Open"): number {
  const rows = mem.public.many(
    `INSERT INTO tickets (title, description, priority, status, created_by)
     VALUES ('Seed ticket', 'Seed description', 'Medium', '${status}', 1)
     RETURNING id`,
  );
  return (rows[0] as { id: number }).id;
}
