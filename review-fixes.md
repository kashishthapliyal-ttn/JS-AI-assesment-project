# Review Fixes

Concrete changes made in response to the code review (see [code-review-notes.md](code-review-notes.md)).

## Fix 1 — Reject empty update payloads

**File:** `src/backend/src/schemas.ts`

`UpdateTicketSchema` is `.partial()` so every field is optional. Without a guard, `PATCH /tickets/:id` with `{}` would be a silent no-op. Added a refinement:

```ts
export const UpdateTicketSchema = z
  .object({
    /* title, description, priority, assignedTo */
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });
```

Result: an empty update now returns 400 with a clear message.

## Fix 2 — FK existence checks return 400, not 500

**File:** `src/backend/src/routes/tickets.ts`

Relying only on the database FK constraint meant a bad `createdBy`/`assignedTo` surfaced as an unhandled error (500). Added explicit checks:

```ts
async function userExists(id: number): Promise<boolean> {
  const { rows } = await pool.query("SELECT 1 FROM users WHERE id = $1", [id]);
  return rows.length > 0;
}
// ...
if (!(await userExists(createdBy))) {
  throw new ValidationError(`User with id ${createdBy} does not exist`);
}
if (assignedTo != null && !(await userExists(assignedTo))) {
  throw new ValidationError(
    `Assignee user with id ${assignedTo} does not exist`,
  );
}
```

Applied in the create-ticket, update-ticket, and add-comment handlers. These now return 400 with a descriptive message, verified by the test "Create with non-existent createdBy returns 400".

## Fix 3 — Frontend transitions mirror the backend state machine

**File:** `src/frontend/src/types.ts`

Documented and confirmed the `NEXT_STATUSES` map used by the UI's status control is identical to the backend `ALLOWED_TRANSITIONS` in `src/backend/src/stateMachine.ts`:

```ts
export const NEXT_STATUSES: Record<TicketStatus, TicketStatus[]> = {
  Open: ["In Progress", "Cancelled"],
  "In Progress": ["Resolved", "Cancelled"],
  Resolved: ["Closed"],
  Closed: [],
  Cancelled: [],
};
```

The UI only renders buttons for legal next states; the backend still validates independently (defence in depth), so an out-of-date UI can never force an illegal transition.

## Verification

After these fixes:

- `npm test` → 26 passed
- `npx tsc --noEmit` (backend) → 0 errors
- `npm run build` (frontend) → success
