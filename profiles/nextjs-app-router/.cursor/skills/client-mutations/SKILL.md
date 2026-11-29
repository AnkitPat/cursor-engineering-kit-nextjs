---
name: client-mutations
description: Implements client-side mutations via fetch to Route Handlers or upstream APIs when Server Actions or react-hook-form are not the dominant pattern. Use when wiring contact forms, login, or POST flows from client components.
paths:
  - src/components/**/*
  - src/containers/**/*
  - src/app/**/*
  - src/services/**/*
---

# Client mutations

Use when the app posts from **client components** to `src/services/*.ts` or `/api/*` route handlers.

## Pattern

1. Keep **submit UI** in a client leaf (`"use client"`).
2. Call a **typed service function** or `fetch('/api/...')` — do not embed raw URLs in JSX without constants.
3. Validate on the server in the **route handler** (or upstream); client checks are UX only.
4. Auth headers / cookies: read team conventions (`server-only` auth modules vs client cookie helpers).

## vs other skills

| Repo pattern | Skill |
| --- | --- |
| `react-hook-form` + resolver | **forms-rhf** |
| `"use server"` mutations | **server-actions** |
| POST `src/app/api/**/route.ts` | **route-handlers** + this skill |

## Types

Prefer `src/types/**` or colocated `*.d.ts` / form types — Zod is optional; do not introduce Zod only for the agent.

No `any` on POST bodies; narrow `unknown` at the handler boundary.