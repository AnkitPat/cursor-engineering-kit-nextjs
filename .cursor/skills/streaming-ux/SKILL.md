---
name: streaming-ux
description: Designs loading.tsx, error.tsx, Suspense boundaries, and streaming layouts for Next.js App Router. Use when improving perceived performance, skeletons, error boundaries, or parallel route loading.
paths:
  - src/app/**/*
---

# Streaming UX

Stream the shell fast; suspend the slow parts.

## Files

| File | Role |
| --- | --- |
| `loading.tsx` | Route-level fallback while the segment’s RSC tree resolves |
| `error.tsx` | Client error boundary for the segment (`'use client'`) |
| `not-found.tsx` | 404 UI for the segment |
| `<Suspense>` | Finer-grained fallback inside a page or layout |

## Patterns

- Put **slow data** under its own `async` child wrapped in `Suspense`, not at the top of the page.
- Keep `loading.tsx` visually stable (fixed heights) to limit CLS — Tailwind utilities only, no layout jump.
- `error.tsx` should offer a retry (`reset`) and log server-side details, not expose secrets.

## Do not

- Suspend the entire app in root `layout` for one widget.
- Hide errors by swallowing in RSC without an `error.tsx` boundary.

## Audit

```markdown
- Segment: ...
- Slow work location: ...
- Fallback: loading.tsx | Suspense | missing
- CLS risk: ...
```