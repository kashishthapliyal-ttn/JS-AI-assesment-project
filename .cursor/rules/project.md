---
description: Always-on project context for the Support Ticket Management System
alwaysApply: true
---

# Project: Support Ticket Management System

## Purpose

Internal support ticket tracker. Seeded users create, update, comment on, and progress tickets through an enforced status state machine.

## Stack

- Backend: Node.js + Express + TypeScript (src/backend/, port 3001)
- Frontend: React 18 + Vite + TypeScript (src/frontend/, port 5173)
- Database: PostgreSQL via pg (node-postgres); credentials from .env (gitignored)
- Validation: Zod (backend only)
- Tests: Vitest + Supertest

## Status State Machine (enforced server-side)

Valid transitions ONLY:

- Open → In Progress
- Open → Cancelled
- In Progress → Resolved
- In Progress → Cancelled
- Resolved → Closed
  All other transitions are INVALID → return 422.
  Closed and Cancelled are terminal states (no outgoing transitions).

## Coding Conventions

- TypeScript strict mode. No `any` without a comment.
- All API errors: { error: string, details?: object }
- HTTP codes: 400 validation, 404 not found, 422 business rule, 500 unexpected
- No secrets in code or repository
- No authentication (Core scope)
- Users are seeded only; no user management UI

## Out of Scope

- Auth / login / logout
- User registration or management
- Ticket deletion
- Comment editing / deletion
- Pagination (beyond default sort updatedAt DESC)
