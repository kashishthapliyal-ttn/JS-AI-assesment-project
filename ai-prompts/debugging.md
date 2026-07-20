# AI Prompts — Debugging

Each entry: the symptom I gave Cursor, its diagnosis, and what I validated. Full write-ups in [../debugging-notes.md](../debugging-notes.md).

---

## Prompt 1 — better-sqlite3 native build failure

**Prompt (summary):** "`npm install` fails building better-sqlite3 with an MSBuild error on Node 24. What are my options?"

**AI diagnosis:** No prebuilt binary for Node 24 on Windows → falls back to native compilation requiring the VS C++ toolchain. Options: install build tools, or use Node's built-in `node:sqlite`.

**Validated:** Chose to avoid the fragile native dependency. (Later moved to PostgreSQL per requirements.)

---

## Prompt 2 — Vitest cannot resolve node:sqlite

**Prompt (summary):** "Tests fail: `Failed to load url sqlite (resolved id: sqlite)`. App runs fine under ts-node though."

**AI diagnosis:** Vite strips the `node:` prefix for this experimental built-in and can't resolve it statically. Config-based externalisation won't help because it's a static-import-analysis problem. Fix: load it at runtime via `process.getBuiltinModule('node:sqlite')`, which the bundler can't see.

**Validated:** Implemented a `sqlite.ts` loader; tests passed and the app still ran. (Superseded by PostgreSQL migration.)

---

## Prompt 3 — db:seed path / ESM resolution after PG migration

**Prompt (summary):** "`npm run db:seed` fails with module-not-found for a cross-directory import, resolved as ESM."

**AI diagnosis:** The seed script's cross-package import was handled by Node's ESM loader (needs extensions), and the npm script path was wrong. Make the seed self-contained: `database/seed.sql` executed by a backend `seedRunner.ts` that reads the file by absolute path.

**Validated:** `seedRunner.ts` and `dbSetup.ts` read their `.sql` files via `__dirname`-based absolute paths — independent of CWD.

---

## Prompt 4 — pg-mem missing function

**Prompt (summary):** "All 26 tests fail: `function pg_get_serial_sequence(text,text) does not exist`."

**AI diagnosis:** pg-mem doesn't implement that function; it was used in a `setval` in the test seed that isn't needed there (tests use fixed user IDs). Remove it from the test helper only, keep it in production `seed.sql`.

**Validated:** Removed the line; `npm test` → 26 passed.
