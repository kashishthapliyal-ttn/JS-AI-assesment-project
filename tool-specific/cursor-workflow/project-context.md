# Project Context — Support Ticket Management System

## Purpose

This is the grounding document for all Cursor AI sessions on this project. Paste or reference this at the start of any new chat session to give the AI full context.

## What We Are Building

A full-stack internal Support Ticket Management System for the JS AI Capability Exercise. It allows seeded internal users to create, update, comment on, search, and progress tickets through an enforced status state machine.

## Tech Stack

- **Backend**: Node.js + Express + TypeScript, port 3001
- **Frontend**: React 18 + Vite + TypeScript, port 5173
- **Database**: PostgreSQL via `pg` (node-postgres); credentials from `.env` (gitignored)
- **Validation**: Zod (server-side only)
- **Tests**: Vitest + Supertest (integration tests only, backend)
- **No auth** — Core scope, users are seeded

## Key Domain Rules

1. Tickets have statuses: Open, In Progress, Resolved, Closed, Cancelled.
2. Status changes are only valid if they follow the state machine:
   - Open → In Progress ✓
   - Open → Cancelled ✓
   - In Progress → Resolved ✓
   - In Progress → Cancelled ✓
   - Resolved → Closed ✓
   - All other transitions → rejected (422)
3. Closed and Cancelled are terminal states.
4. All validation happens at the backend boundary using Zod.
5. Users are seeded (no user management UI).

## Repository Structure

```
src/backend/     — Express API
src/frontend/    — React app
tests/           — Integration tests
database/        — schema.sql, seed.ts, setup-notes.md
ai-prompts/      — Prompt history by phase
tool-specific/cursor-workflow/  — This folder
```

## Coding Conventions

- TypeScript strict mode; no `any` without a comment explaining why.
- All API errors return `{ error: string, details?: object }`.
- HTTP status codes: 400 validation, 404 not found, 422 business rule, 500 unexpected.
- Zod parses at the route handler; DB is never touched before validation passes.
- State machine lives in `src/backend/src/stateMachine.ts` and is the only place transitions are evaluated.
- No secrets in code or repository.

## Files to Reference

- `api-contract.md` — all endpoints, request/response shapes
- `data-model.md` — DB schema
- `design-notes.md` — architecture decisions
- `acceptance-criteria.md` — what "done" looks like
