# Tool Workflow — AI-Assisted Engineering with Cursor

## 1. Primary AI Tool Used

**Cursor** — an AI-native IDE that integrates Claude directly into the development environment. Used for the full software development lifecycle: requirement analysis, planning, implementation, testing, debugging, code review, and documentation.

## 2. How I Provide Project Context to the Tool

Before writing any code, I set up persistent project context so that Cursor understands the project in every session:

- `.cursor/rules/` contains always-on rules: the domain (support tickets), the tech stack (Node/Express/React/TypeScript/PostgreSQL), coding conventions, validation strategy (Zod), and the status state machine rules.
- `tool-specific/cursor-workflow/project-context.md` contains a concise project brief that I paste as context when starting a new chat session.
- `tool-specific/cursor-workflow/spec.md` defines the full feature spec, used as the grounding document for implementation prompts.
- Open files in the IDE are automatically included in Cursor's context window, so I keep the relevant files open when prompting for related changes.

## 3. How I Use AI for Requirement Analysis

I start by describing the business problem to Cursor and asking it to:

- Restate the requirements in its own words (to surface misunderstandings)
- Identify ambiguities and edge cases
- Enumerate functional and non-functional requirements
- Propose acceptance criteria

I then review its output, correct misunderstandings, and produce `requirements-analysis.md` and `acceptance-criteria.md` as agreed documents — not just AI output.

## 4. How I Use AI for Planning and Design

After requirements are stable, I prompt Cursor to:

- Propose a system architecture (frontend / backend / DB layers)
- Draft the data model (entities, fields, relationships)
- Define the API contract (endpoints, request/response shapes, error codes)
- Map out the status state machine transitions
- Produce a sequenced implementation plan

I validate each of these against the requirements before writing code. Outputs go into `implementation-plan.md`, `design-notes.md`, `api-contract.md`, `data-model.md`, and `ui-flow.md`.

## 5. How I Use AI for Code Generation

I use a spec-driven approach:

1. Point Cursor to the relevant spec document (e.g., API contract).
2. Give a focused, scoped prompt: "Implement the `PATCH /tickets/:id/status` route according to the API contract and the state machine rules in design-notes.md."
3. Review the generated code before accepting it — I never blindly accept multi-file generations.
4. Iterate: if the code is wrong or incomplete, I tell Cursor what is wrong specifically and ask it to fix only that piece.

I avoid broad "build the whole app" prompts. Each prompt targets one module or function.

## 6. How I Validate AI-Generated Code

- **Read the code**: I read every line of generated code before committing it.
- **Type checking**: `tsc --noEmit` after each backend change to catch type errors.
- **Run the tests**: integration tests run after every backend change.
- **Manual testing**: I exercise the UI manually after frontend changes.
- **Compare against spec**: I verify each implementation against the API contract and acceptance criteria.
- **Check error paths**: I test unhappy paths (invalid inputs, invalid transitions) explicitly.

## 7. How I Use AI for Testing

- Ask Cursor to propose a test strategy before writing tests.
- Prompt it to generate integration tests for the state machine: "Write Supertest integration tests for the status transition endpoint. Cover each valid transition and at least three invalid transitions. Use an in-memory pg-mem database injected into the app factory."
- Review the test cases — AI sometimes misses edge cases or writes tests that pass trivially. I add cases it missed.
- Run tests and feed failures back to Cursor for diagnosis.

## 8. How I Use AI for Debugging

When something is broken:

1. I describe the symptom precisely (error message + stack trace + what I expected vs what happened).
2. I include the relevant code in context.
3. I ask Cursor to explain what it thinks is wrong and why.
4. I evaluate its diagnosis before applying any fix.
5. I document the issue and resolution in `debugging-notes.md`.

I do not simply ask Cursor to "fix the error" without understanding the root cause.

## 9. How I Use AI for Code Review

After implementing a module, I prompt Cursor to review it:

- "Review this route handler for security issues, edge cases, and consistency with the API contract."
- "Check this state machine implementation — are there any transitions I've missed or that could be bypassed?"

I treat the review as a peer's suggestions, not ground truth. I accept, modify, or reject each suggestion with a reason, documented in `code-review-notes.md` and `review-fixes.md`.

## 10. What Information I Avoid Sharing with AI Tools

- Real credentials, API keys, passwords, or secrets of any kind.
- Personal data (real user names, emails, or any PII from production systems).
- Proprietary business logic or data models from actual work projects.
- Internal system URLs, infrastructure details, or security configurations.
- Any information that is not necessary for the task at hand (minimal context principle).

For this exercise, all data is synthetic and no real credentials exist.

## 11. How I Would Reuse This Workflow in a Real Project

This workflow is intentionally tool-agnostic and lifecycle-complete:

1. **Persistent context** — the `.cursor/rules/` and `project-context.md` pattern works for any project. Set it up once at project start and every AI session is grounded immediately.
2. **Spec-first prompting** — writing the spec document before code forces clarity and gives the AI a precise target. The spec becomes the source of truth for reviews and tests too.
3. **Focused prompts** — one module at a time, with the spec in context. This produces reviewable, understandable output.
4. **Validate before accept** — type-check, test, and manually verify every generation. Never ship unread AI output.
5. **Prompt history** — keeping `ai-prompts/` in the repo means the next developer (or your future self) can see what was tried, what worked, and what was corrected. This is reusable institutional knowledge.
6. **Lifecycle artifacts** — requirements, design, test strategy, debugging notes, and reflection documents are cheap to produce AI-assisted and add significant value to handovers and onboarding.
