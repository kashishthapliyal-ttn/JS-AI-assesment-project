# AI Prompts — Code Review

Full outcomes in [../code-review-notes.md](../code-review-notes.md) and [../review-fixes.md](../review-fixes.md).

---

## Prompt 1 — Security & SQL review

**Prompt (summary):** "Review the ticket routes for SQL injection and unsafe patterns. Confirm all queries are parameterised."

**AI response (summary):** Confirmed all queries use `$n` placeholders; no string interpolation of user input. Flagged that FK violations would surface as 500s.

**Accepted:** The parameterisation confirmation; acted on the FK feedback by adding `userExists()` checks returning 400.

**Rejected:** Nothing here.

---

## Prompt 2 — State machine correctness

**Prompt (summary):** "Review the status endpoint. Are the HTTP codes correct for invalid enum vs invalid transition? Any way to bypass the machine?"

**AI response (summary):** Confirmed invalid enum → 400 (Zod) and invalid transition → 422 (state machine); all status writes go through `canTransition`. Suggested moving logic to DB triggers.

**Accepted:** Confirmation of correctness.

**Rejected:** DB triggers — keeping the machine in a pure, testable TS module is clearer.

---

## Prompt 3 — Contract & validation consistency

**Prompt (summary):** "Check the update endpoint and the frontend status control for consistency with the contract."

**AI response (summary):** Noted an empty update body was a silent no-op; confirmed the UI's `NEXT_STATUSES` mirrors the backend.

**Accepted:** Added `.refine` to reject empty updates; documented the UI/backend transition-map parity.

**Rejected:** Suggestion to add optimistic locking — out of Core scope.

---

## Prompt 4 — Over-engineering check

**Prompt (summary):** "Am I missing anything, and is anything over-engineered for Core?"

**AI response (summary):** Suggested an ORM and an asyncHandler wrapper.

**Rejected both:** ORM is overkill for 3 tables; explicit try/catch is more readable at this size. Documented the reasoning.
