# Debugging Notes

These are real issues encountered during the build, how they were investigated with Cursor's help, and how they were resolved.

## Issue 1 — `better-sqlite3` native build failure (initial SQLite iteration)

### Problem

The first iteration used SQLite via `better-sqlite3`. `npm install` failed while compiling the native addon:

```
gyp ERR! build error
MSBuild.exe failed with exit code: 1
node -v v24.13.0
```

### How I Investigated

- Read the full npm error log. The failure was in `node-gyp` invoking MSBuild — a native compilation step.
- Recognised that `better-sqlite3` had no prebuilt binary for the very new Node 24 on this Windows machine, so it fell back to compiling from source, which requires a working Visual Studio C++ toolchain.

### How AI Helped

Cursor suggested two paths: (a) install the VS build tools, or (b) switch to Node's built-in `node:sqlite`, which needs no compilation.

### What I Validated

I chose `node:sqlite` to avoid a fragile native toolchain dependency, and confirmed the app ran under `ts-node`.

### Final Fix (interim)

Switched to `node:sqlite` via `process.getBuiltinModule('node:sqlite')` (see Issue 2). Later, per requirements, the project migrated to PostgreSQL entirely (Issue 3).

---

## Issue 2 — Vitest could not resolve `node:sqlite`

### Problem

With `node:sqlite`, the app ran fine but `npm test` failed at import time:

```
Error: Failed to load url sqlite (resolved id: sqlite). Does the file exist?
```

### How I Investigated

- Noted that the error came from Vite's transform pipeline, which strips the `node:` prefix and tries to resolve a bare `sqlite` module.
- Confirmed `node:sqlite` is an experimental built-in not present in Vite's known-builtins list, so Vite mishandled it.
- Tried `ssr.external`, `server.deps.external`, and upgrading Vitest 1.x → 2.x — none resolved it because the problem is static import analysis.

### How AI Helped

Cursor proposed loading the module via a runtime call the bundler cannot see: `process.getBuiltinModule('node:sqlite')` instead of a static `import`.

### What I Validated

After routing all SQLite access through a small `sqlite.ts` loader using `process.getBuiltinModule`, `npm test` passed (22/22 at that time), and the app still ran under `ts-node`.

### Final Fix

Runtime built-in loading via `process.getBuiltinModule`. (Superseded by the PostgreSQL migration.)

---

## Issue 3 — Migration to PostgreSQL: `db:seed` path and ESM resolution

### Problem

After migrating to PostgreSQL, `npm run db:seed` failed:

```
Error: Cannot find module './seed.ts'
...
ERR_MODULE_NOT_FOUND ... src/backend/src/sqlite
```

Two causes: the npm script pointed at the wrong relative path, and the seed script's cross-directory import was being resolved by Node's ESM loader (which requires file extensions).

### How I Investigated

- The `db:seed` script ran from `src/backend` but referenced `database/seed.ts` relative to the wrong base.
- The seed script imported a backend module across directories; run outside the backend `tsconfig` rootDir, it was treated as ESM and failed extensionless resolution.

### How AI Helped

Cursor recommended making the seed a self-contained artifact: move seed data into a plain `database/seed.sql` file and add a `seedRunner.ts` inside the backend that reads and executes the SQL via `pg`. This removes cross-package imports and path fragility entirely.

### What I Validated

`npm run db:setup` and the seed runner read their `.sql` files by absolute path (built from `__dirname`), so they are independent of the working directory.

### Final Fix

`database/schema.sql` + `database/seed.sql` executed by `src/backend/src/dbSetup.ts` and `src/backend/src/seedRunner.ts`.

---

## Issue 4 — `pg-mem` does not implement `pg_get_serial_sequence`

### Problem

After pointing tests at `pg-mem`, all 26 tests failed:

```
ERROR: function pg_get_serial_sequence(text,text) does not exist
HINT: pg-mem implements very few native functions.
```

### How I Investigated

- The failing statement was the `setval(pg_get_serial_sequence('users','id'), 4)` call in the test seed helper.
- pg-mem supports the schema and DML we use, but not this particular sequence-introspection function.
- Realised the `setval` was unnecessary in tests: tests never insert new users (they use fixed IDs 1–4), so the sequence never needs syncing.

### How AI Helped

Cursor confirmed the sequence reset was only needed in the production `seed.sql` (which runs against real Postgres), not in the pg-mem test seed, and suggested removing it from the helper.

### What I Validated

Removed the `setval` line from `tests/helpers/testDb.ts`, re-ran `npm test` → **26 passed**. The production `seed.sql` still keeps `setval` for real Postgres correctness.

### Final Fix

Dropped the unsupported `setval` from the test helper only.
