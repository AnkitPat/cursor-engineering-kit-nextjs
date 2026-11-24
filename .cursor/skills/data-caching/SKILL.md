---
name: data-caching
description: Guides fetch, cache, and deduplication in Next.js App Router — RSC data loading, cache tags, and avoiding client waterfalls. Use when loading data in layouts or pages, tuning caching, or fixing duplicate fetches.
paths:
  - src/app/**/*
  - src/lib/**/*
---

# Data & caching

Load on the server first. Cache deliberately.

## Load hierarchy

1. **Page / layout (RSC)** — `async` component, `await fetch()` or DB call.
2. **Shared fetcher** — one module in `src/lib/` with typed return; pass results as props.
3. **Client** — only for live updates after hydration, not initial HTML data.

## fetch options

- Default: respect Next.js caching for static-ish data.
- `cache: 'no-store'` for per-request or highly dynamic data.
- `next: { tags: ['entity:id'] }` when you will `revalidateTag` from Server Actions.

Use `unstable_cache` (or your repo’s pattern) to wrap expensive non-fetch IO with explicit keys and tags.

## Anti-patterns

- `useEffect` + `fetch('/api/...')` on a page that could be server-rendered.
- The same entity fetched in parent layout and child page without a shared helper (unless intentionally parallel and cheap).
- Returning secrets or huge blobs through client props.

## Report when auditing

```markdown
- Route: ...
- Data source: ...
- Cache: default | no-store | tag: ...
- Waterfall risk: yes/no + where
```