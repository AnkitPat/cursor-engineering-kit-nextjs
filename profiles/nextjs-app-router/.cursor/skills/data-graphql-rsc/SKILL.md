---
name: data-graphql-rsc
description: Loads GraphQL or typed API data in React Server Components via Apollo or fetch wrappers in lib/services. Use when editing src/lib/graphql, Apollo server queries, or RSC pages that call queryGraphQL or similar helpers.
paths:
  - src/lib/**/*
  - src/services/**/*
  - src/app/**/*
---

# GraphQL / API data in RSC

Many App Router apps centralize server reads in `src/lib/**` and `src/services/**`, not in `src/actions/`.

## Pattern

1. Keep **queries and fragments** in dedicated modules (`queries.ts`, `fragments.ts`).
2. Expose one **server entry** (e.g. `queryGraphQL`, `apolloServerQuery`) that sets cache / `revalidate` policy in one place.
3. Call that entry from async Server Components — avoid duplicating fetch options in every `page.tsx`.
4. Client islands use the **client** Apollo provider or `fetch('/api/...')` — do not import server-only clients into `"use client"` files.

## Caching

- Prefer explicit `revalidate` or `cache: 'no-store'` on the helper, documented per query.
- Do not assume `revalidateTag` exists in the repo until you grep for it.

## Errors

Return typed `{ data, error }` or throw at the boundary — pick one style per feature and stay consistent.

See **data-caching** for fetch waterfalls; **client-mutations** for POST from the browser.