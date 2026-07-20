/**
 * Seeds the configured PostgreSQL database with sample data.
 * Usage: npm run db:seed
 *
 * Reads database/seed.sql and executes it. The seed script is idempotent
 * (uses ON CONFLICT DO NOTHING and resets sequences), so it is safe to re-run.
 */
import fs from "node:fs";
import path from "node:path";
import pool from "./db";

async function main() {
  const seedPath = path.join(
    __dirname,
    "..",
    "..",
    "..",
    "database",
    "seed.sql",
  );
  const seedSql = fs.readFileSync(seedPath, "utf-8");

  await pool.query(seedSql);
  console.log("Seed data applied successfully.");
  await pool.end();
}

main().catch((err) => {
  console.error("Failed to seed data:", err.message);
  process.exit(1);
});
