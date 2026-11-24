---
name: perf-cwv-audit
description: Audits Next.js bundle size, RSC client leaks, dynamic imports, images, and fonts for Core Web Vitals. Use when investigating performance, LCP, CLS, INP, bundle weight, client/server boundaries, or slow pages.
paths:
  - src/app/**/*
  - src/components/**/*
---

# Perf / CWV audit

Read-only by default. Report findings; do not rewrite the app unless the user asks for fixes.

For boundary splits, use **rsc-boundary** first; return here for bundle and vitals impact.

## Checklist

1. **Client leaks** — `"use client"` files that import server-only modules, or server files that import client leaves unnecessarily. Prefer a small client child over a client page.
2. **Bundle** — large dependencies in client components. Flag `next/dynamic` with `ssr: false` only when necessary; lazy-load charts, editors, maps.
3. **Images** — LCP heroes use `next/image` with `sizes`, dimensions or `fill`, and stable Tailwind layout (avoid CLS from unsized containers).
4. **Fonts** — `next/font` only; no blocking link tags in client components.
5. **Data** — no client `useEffect` fetch for data the server already has; check layouts vs pages for waterfalls (**data-caching**).

## Report

```markdown
- Page / entry: ...
- Blocking: ...
- Should fix: ...
- Measurements to take: (bundle analyzer, Lighthouse LCP/CLS/INP — describe, do not invent scores)
```

Do not add new test files. Do not recommend disabling RSC or shipping a global `"use client"` layout.