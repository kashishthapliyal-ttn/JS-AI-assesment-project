# AI Prompts — Documentation

---

## Prompt 1 — README

**Prompt (summary):** "Write a README covering stack, features, the state machine, prerequisites, PostgreSQL setup (create DB in pgAdmin, .env config), install/migrate/seed/run for backend and frontend, testing, structure, API overview, and security notes."

**AI response (summary):** Produced the README structure and content.

**Accepted:** Overall structure and setup steps.

**Changed:** Made the DB-creation-first requirement explicit and clarified that tests need no live DB (pg-mem).

---

## Prompt 2 — Lifecycle artifacts

**Prompt (summary):** "Draft the reflection, PR description, and final AI usage summary based on what we actually did, including the debugging episodes and review decisions. Be honest about what AI got wrong."

**AI response (summary):** Produced drafts referencing the real issues (native build, bundler resolution, pg-mem) and the review outcomes.

**Accepted:** The honest framing and structure.

**Changed:** Ensured specifics matched the actual session (26 tests, the four debugging episodes, the rejected suggestions) rather than generic claims.

---

## Prompt 3 — Keeping docs consistent after the PostgreSQL migration

**Prompt (summary):** "We migrated SQLite → PostgreSQL. Find and update all docs and rules that still reference SQLite/better-sqlite3 so the repository is internally consistent."

**AI response (summary):** Located references across the markdown files and cursor rules and updated them, leaving a single intentional migration note in the implementation plan.

**Accepted:** The consistency pass.

**Validated:** Re-searched for SQLite/better-sqlite3 references; only the intentional historical note remains.
