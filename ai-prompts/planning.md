# AI Prompts — Planning

Prompt history for the requirement-analysis and planning phase. Summaries, not always verbatim.

---

## Prompt 1 — Requirement understanding

**Prompt (summary):** "Read this Support Ticket Management System brief. Restate it in your own words, list functional and non-functional requirements, assumptions, clarifying questions for a product owner, and edge cases. Core scope only."

**AI response (summary):** Produced a structured breakdown: FRs (CRUD, status machine, comments, search/filter, persistence), NFRs (stack, no secrets, README), assumptions, and edge cases.

**Accepted:** The overall structure and most edge cases (terminal-state transitions, missing required fields, unknown user IDs).

**Changed:** Tightened assumptions — made explicit that keyword search is OR across title/description, default sort is `updated_at DESC`, and Resolved/Cancelled cannot be re-opened.

**Rejected:** A suggestion to include SLA/priority-escalation logic — out of Core scope.

---

## Prompt 2 — Decisions and scope

**Prompt (summary):** "Given Core-only scope with Cursor as the tool, propose the smallest buildable plan and the repository structure required by the brief."

**AI response (summary):** Proposed the phased plan (scaffold → planning docs → backend → tests → frontend → artifacts) and the required repo layout.

**Accepted:** The phase ordering (backend before frontend so the contract is stable; tests alongside backend).

**Changed:** Chose to keep tests inside `src/backend/tests` for tooling simplicity rather than a top-level `tests/` package.

**Rejected:** Building extra Stretch features up front — deferred to keep Core clean.

---

## Prompt 3 — Database choice (revised twice)

**Prompt (summary):** "Recommend a local database that survives restart with minimal setup."

**AI response (summary):** Initially recommended SQLite for zero-setup. After a native-build failure and a later requirement to use PostgreSQL, re-planned around PostgreSQL with credentials in `.env` and pg-mem for tests.

**Accepted:** Final decision — PostgreSQL via `pg`, `.env` credentials, pg-mem for self-contained tests.

**Changed:** Migrated the whole data layer from SQLite to PostgreSQL when the requirement was set.

**Rejected:** Keeping SQLite once PostgreSQL was required.
