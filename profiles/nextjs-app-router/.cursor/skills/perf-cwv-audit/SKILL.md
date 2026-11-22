---
name: perf-cwv-audit
description: Audits Next.js bundle size, RSC client leaks, dynamic imports, images, and fonts for Core Web Vitals. Use when investigating performance, LCP, CLS, INP, bundle weight, client/server boundaries, or slow pages.
---

# Perf / CWV audit

Read-only by default. Report findings; do not rewrite the app unless the user asks for fixes.

## Checklist

1. **Client leaks** — `"use client"` files that import server-only modules, or server files that import client leaves unnecessarily. Prefer a small client child over a client page.
2. **Bundle** — large dependencies pulled into client components. Flag `import()` / `next/dynamic` opportunities for below-fold or heavy widgets (charts, editors, maps).
3. **Images** — LCP candidates must use `next/image` (or equivalent) with explicit `sizes`, width/height or `fill`, and avoid unstyled layout shift.
4. **Fonts** — `next/font` only; no extra webfont CSS that blocks render.
5. **Data** — no client `useEffect` fetch for data the server already has. Watch waterfalls in `src/app` layouts vs pages.

## Report

```markdown
- Page / entry: ...
- Blocking: ...
- Should fix: ...
- Measurements to take: (bundle analyzer, Lighthouse LCP/CLS/INP — describe, do not invent scores)
```

Do not add new test files. Do not recommend disabling RSC or shipping a global `"use client"` layout.
