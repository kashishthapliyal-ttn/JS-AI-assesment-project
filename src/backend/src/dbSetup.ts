/**
 * Applies the database schema to the configured PostgreSQL database.
 * Usage: npm run db:setup
 *
 * Prerequisite: the target database (DB_NAME) must already exist.
 * Create it in pgAdmin or with: CREATE DATABASE support_tickets;
 */
import fs from "node:fs";
import path from "node:path";
import pool from "./db";

async function main() {
  const schemaPath = path.join(
    __dirname,
    "..",
    "..",
    "..",
    "database",
    "schema.sql",
  );
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");

  await pool.query(schemaSql);
  console.log("Database schema applied successfully.");
  await pool.end();
}

main().catch((err) => {
  console.error("Failed to apply schema:", err.message);
  process.exit(1);
});
