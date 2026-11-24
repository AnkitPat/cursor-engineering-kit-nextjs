---
name: rsc-boundary
description: Audits and designs React Server Component vs client boundaries in Next.js App Router. Use when adding "use client", splitting components, fixing server-only import errors, or reviewing prop types that cross the boundary.
paths:
  - src/app/**/*
  - src/components/**/*
---

# RSC boundary

Keep the server default. Client is a **leaf**, not a page wrapper.

## Decide client vs server

| Need | Where |
| --- | --- |
| `fetch`, DB, secrets, `cookies()`, `headers()` | Server Component, Server Action, or Route Handler |
| `useState`, `useEffect`, browser APIs, RHF, Radix dialogs | Client component (smallest viable subtree) |
| Shared UI with no hooks | Server Component (can import client **children** as slots) |

## Rules

- Never import `server-only`, DB clients, or env secrets from a `"use client"` file.
- Pass **serializable** props only (no functions, class instances, Dates unless you agree on a format).
- Prefer: `async function Page()` imports `InteractiveWidget` (client) with plain props.
- Avoid: `"use client"` on `layout.tsx` or `page.tsx` unless there is no alternative.

## Audit output

```markdown
- File: ...
- Current: server | client
- Issue: ...
- Fix: <split pattern — e.g. move hook into ClientForm, keep page server>
```

Pair with **perf-cwv-audit** for bundle impact after boundary moves.