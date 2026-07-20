# Cursor Rules & Persistent Instructions

This file documents the persistent instructions set up in `.cursor/rules/` to give Cursor consistent context across all sessions.

## Rule Files Created

### `.cursor/rules/project.md` — Always-on project context

Applied to all files in the workspace. Contains:

- Project name and purpose
- Tech stack summary
- Status state machine rules (inline)
- Coding conventions (TypeScript strict, Zod validation, error response shape)
- What is out of scope (auth, user management)

### `.cursor/rules/backend.md` — Backend-specific rules

Applied to `src/backend/**`. Contains:

- Express route conventions
- Zod validation placement (before DB access)
- Error class hierarchy
- DB module usage (singleton import, prepared statements)
- No raw SQL string concatenation (use parameterised queries)

### `.cursor/rules/frontend.md` — Frontend-specific rules

Applied to `src/frontend/**`. Contains:

- React functional components only
- No external state management library
- CSS custom properties for theming
- All async calls go through `src/api/client.ts`
- Every async action has loading/error/empty states

## How These Rules Help

By persisting these rules:

1. Every new Cursor chat session is immediately grounded in the project without re-pasting context.
2. Cursor suggests code that follows the established conventions automatically.
3. When reviewing AI-generated code, deviations from these rules are easy to spot.
4. The rules serve as a lightweight architecture decision record.

## Example: Rule Enforcement in Practice

When I asked Cursor to "add the comments route", without rules it suggested putting validation inline with ad-hoc `if (!body.message)` checks. With the backend rule in place (`Zod validation before DB access`), it generated a Zod schema parse first. I still reviewed the output, but the rules reduced correction iterations.
