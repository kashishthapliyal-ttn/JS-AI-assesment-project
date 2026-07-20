# Final AI Usage Summary

## Primary Tool

**Cursor** (AI-native IDE) used across the entire software development lifecycle.

## Where AI Was Used

| Lifecycle Phase      | AI Involvement                                                       | Evidence                                                                      |
| -------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Requirement analysis | Restated brief, surfaced ambiguities, enumerated FRs/NFRs/edge cases | `requirements-analysis.md`, `ai-prompts/planning.md`                          |
| Planning & design    | Architecture, data model, API contract, state machine, plan          | `design-notes.md`, `api-contract.md`, `data-model.md`, `ai-prompts/design.md` |
| Implementation       | Generated backend/frontend modules one at a time against the spec    | `src/**`, `ai-prompts/implementation.md`                                      |
| Testing              | Generated Supertest + pg-mem tests; I extended coverage              | `src/backend/tests/**`, `ai-prompts/testing.md`                               |
| Debugging            | Diagnosed native-build, bundler, and pg-mem issues                   | `debugging-notes.md`, `ai-prompts/debugging.md`                               |
| Code review          | Reviewed for security & contract consistency                         | `code-review-notes.md`, `review-fixes.md`, `ai-prompts/code-review.md`        |
| Documentation        | Drafted lifecycle artifacts                                          | all `*.md`, `ai-prompts/documentation.md`                                     |

## Persistent Context Setup

- `.cursor/rules/project.md` — always-on domain, stack, state machine, conventions
- `.cursor/rules/backend.md` — backend patterns (pg factory, parameterised SQL, error classes)
- `.cursor/rules/frontend.md` — frontend patterns (async states, API client, status control)
- `tool-specific/cursor-workflow/` — project context, spec, tasks, acceptance traceability, rules

## How I Kept AI Honest

- Read all generated code before accepting.
- Ran type-check, tests, and build after each change.
- Explicitly tested failure paths.
- Documented every wrong suggestion and how it was corrected (`debugging-notes.md`, `code-review-notes.md`).

## Responsible AI Judgment

- No real credentials, secrets, or PII shared with the tool; all data is synthetic.
- Credentials kept in a gitignored `.env`; only `.env.example` is committed.
- Minimal-context principle: shared only what each task needed.

## Honest Assessment

AI accelerated boilerplate, documentation, and diagnosis substantially, but the engineering judgment — choosing the DB approach after the native-build failure, ensuring the state machine's status codes were correct, extending test coverage, and rejecting over-engineered suggestions — was mine. The value came from using AI as a fast, well-briefed pair-programmer whose output I owned and verified.

## Key Metrics

- 26 integration tests, all passing
- 0 TypeScript errors (backend and frontend)
- 4 documented debugging episodes with root-cause analysis
- 7 code-review observations, 3 acted on, 4 suggestions rejected with rationale
