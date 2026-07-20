---
description: Frontend conventions for React + Vite + TypeScript
globs: src/frontend/**
---

# Frontend Rules

## Component Conventions

- Functional components only (no class components)
- Props interfaces defined inline above the component
- No external state management library (useState + useEffect only)

## API Calls

- All HTTP requests go through `src/api/client.ts`
- Never use fetch() directly in components
- API errors surface the `error` field from the JSON response body

## Async State Pattern

Every component that fetches data MUST handle three states:

- loading: show spinner or skeleton
- error: show inline error message with retry option
- empty: show "no items" message

## Status Control

- The status control component must compute VALID NEXT STATES from the current status
- It renders only buttons for legal transitions (do not show invalid transitions as disabled — just omit them)
- On API error from status change, show the error message inline below the control

## Styling

- Use CSS custom properties for colours and spacing (defined in index.css)
- No external CSS frameworks (no Tailwind, Bootstrap, etc.)
- Priority badges: Low=green, Medium=yellow, High=red
- Status badges: colour-coded per status

## Routing

- React Router v6
- Routes: / (list), /tickets/new (create), /tickets/:id (detail)
