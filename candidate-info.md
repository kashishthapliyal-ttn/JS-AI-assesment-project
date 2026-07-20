# Candidate Information

Name: <!-- Your full name -->
Role: <!-- e.g. SE / SSE / TL -->
Primary Technology Stack: React + Node.js (TypeScript), PostgreSQL
Primary AI Tool Used: Cursor
Project Option Selected: Support Ticket Management System
Assessment Start Date: <!-- e.g. 2026-07-20 -->
Submission Date: <!-- e.g. 2026-07-27 -->

## Project Summary

A full-stack Support Ticket Management System built with Cursor as the primary AI tool. The application allows internal users to create, update, comment on, search, and progress support tickets through an enforced status state machine (Open → In Progress → Resolved → Closed / Cancelled). All data is persisted in PostgreSQL and survives application restarts.

## Tools Used

| Tool                        | Purpose                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| Cursor (AI IDE)             | Primary tool — requirement analysis, planning, code generation, testing, debugging, review |
| Node.js + Express           | Backend API                                                                                |
| React + Vite                | Frontend application                                                                       |
| TypeScript                  | Type safety across the full stack                                                          |
| PostgreSQL + pg             | Database persistence                                                                       |
| dotenv                      | Environment-based DB credentials                                                           |
| Zod                         | Server-side input validation                                                               |
| Vitest + Supertest + pg-mem | Integration testing (in-memory Postgres)                                                   |

## Setup Summary

See [README.md](README.md) for full setup instructions. Quick start:

```bash
# Backend (create the `support_tickets` DB in pgAdmin and a .env first)
cd src/backend && npm install && npm run db:setup && npm run db:seed && npm run dev

# Frontend (new terminal)
cd src/frontend && npm install && npm run dev
```
