# Reflection

## What I Built

A Core Support Ticket Management System: a React + TypeScript frontend, an Express + TypeScript API, and PostgreSQL persistence. The signature piece is a status state machine enforced server-side and mirrored in the UI. Alongside the app, I produced the full set of lifecycle artifacts (requirements, design, API contract, data model, test strategy, prompt history, debugging and review notes).

## How I Used AI (across the lifecycle)

- **Requirement analysis:** had Cursor restate the brief, surface ambiguities, and enumerate functional/non-functional requirements and edge cases, which I refined into `requirements-analysis.md`.
- **Planning & design:** generated and reviewed the architecture, data model, API contract, and state machine before writing code, capturing them as spec documents.
- **Implementation:** spec-driven, one module at a time, with `.cursor/rules/` providing persistent project context so every prompt was grounded.
- **Testing:** generated the Supertest scaffold and pg-mem helper; I reviewed coverage and added missing cases (terminal-state loops, invalid enum vs invalid transition).
- **Debugging:** used Cursor to diagnose a native-build failure, a bundler module-resolution issue, and a pg-mem incompatibility — validating each diagnosis before applying fixes.
- **Review:** asked Cursor to review for security and contract consistency, then accepted/modified/rejected each suggestion with a rationale.

## What AI Helped With Most

- Rapidly scaffolding boilerplate (Express factory, routers, Zod schemas, React components) so I could focus on the state machine and validation.
- Diagnosing environment/tooling issues quickly (native builds, Vite resolution, pg-mem gaps) with concrete next steps.
- Producing consistent, well-structured documentation quickly.

## What AI Got Wrong

- Initially chose `better-sqlite3`, which failed to compile on Node 24 — a real portability trap.
- Suggested Vitest config tweaks that did not fix the `node:sqlite` resolution problem; the working fix (`process.getBuiltinModule`) came only after reasoning about _why_ the earlier attempts failed.
- First test generation missed terminal-state coverage (Closed/Cancelled) and could have passed trivially without them.
- Left a `setval(pg_get_serial_sequence(...))` in the test seed that pg-mem cannot execute.

These reinforced that AI output must be read, run, and validated — not trusted blindly.

## How I Validated AI Output

- Read every generated file before accepting it.
- Ran `tsc --noEmit`, the test suite, and the frontend build after changes.
- Tested unhappy paths explicitly (invalid transitions, missing fields, unknown users).
- Cross-checked implementations against the API contract and acceptance criteria.

## What I Would Improve Next

- Add a unit test tier for the pure state machine and an edge-case/failure tier.
- Add a thin test tier that runs against a real PostgreSQL instance in CI to complement pg-mem.
- Add authentication and role-based authorization (Stretch) and API documentation (Swagger).
- Introduce a small `asyncHandler` if the route count grows, to reduce repetition.

## Reusable Workflow (prompts, rules, specs, templates)

The most reusable outputs are the persistent-context pattern (`.cursor/rules/` + `project-context.md`), the spec-first prompting approach (spec document as the grounding target for code, tests, and review), and the organised `ai-prompts/` history. These transfer directly to real projects and make AI assistance consistent and reviewable rather than ad hoc.
