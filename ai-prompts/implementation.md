# AI Prompts — Implementation

---

## Prompt 1 — State machine

**Prompt (summary):** "Implement `canTransition(from, to)` and `getValidNextStatuses(current)` for these allowed transitions: Open→In Progress, Open→Cancelled, In Progress→Resolved, In Progress→Cancelled, Resolved→Closed. Everything else invalid. Pure module, no side effects."

**AI response (summary):** Produced a `Record<TicketStatus, TicketStatus[]>` map with the two helper functions.

**Accepted:** As-is — clean and directly testable.

**Changed:** Nothing.

---

## Prompt 2 — Tickets router (pg)

**Prompt (summary):** "Implement `createTicketsRouter(pool)` per api-contract.md: list with `?q=` and `?status=`, create, detail-with-comments, update fields, status change (using canTransition), add comment. Parameterised queries only, snake_case columns aliased to camelCase, Zod validation first, throw the custom error classes."

**AI response (summary):** Generated all handlers with parameterised SQL and validation.

**Accepted:** Query structure, aliasing, validation-before-DB order.

**Changed:** Added explicit `userExists()` checks so FK problems return 400 instead of 500 (see review-fixes.md). Added empty-update rejection.

**Rejected:** An `asyncHandler` wrapper suggestion — kept explicit try/catch for readability.

---

## Prompt 3 — Zod schemas

**Prompt (summary):** "Write Zod schemas for create/update ticket, status change, comment, and the list query, matching the API contract."

**AI response (summary):** Produced schemas with enums and constraints.

**Accepted:** Enum definitions and field rules.

**Changed:** Added `.trim().min(1)` so whitespace-only titles/descriptions are rejected; added `.refine` requiring at least one field on update.

---

## Prompt 4 — Frontend components

**Prompt (summary):** "Build the React pages: ticket list (debounced search + status filter), create form, detail (fields, status control showing only legal transitions, comments, inline edit). All API calls through api/client.ts; every async action has loading/error/empty states."

**AI response (summary):** Generated the pages/components and the API client with structured error handling.

**Accepted:** Component structure, `ApiError` handling, status control deriving options from `NEXT_STATUSES`.

**Changed:** Ensured `NEXT_STATUSES` exactly mirrors the backend and that field-level validation errors from the API render inline on the create form.
