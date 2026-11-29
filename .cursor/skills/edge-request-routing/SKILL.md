---
name: edge-request-routing
description: Reviews edge request routing — middleware.ts, proxy.ts, redirects, trailing slash, and internal rewrites. Use when changing locale redirects, legacy host maps, or matcher config.
paths:
  - src/middleware.ts
  - src/proxy.ts
  - redirections.ts
---

# Edge request routing

Next versions and teams use **`src/middleware.ts`**, **`src/proxy.ts`**, or both — inspect the repo; do not add a second pipeline.

## Typical responsibilities

- Locale or host → rewrite / redirect
- Trailing slash policy (align with `next.config` `skipTrailingSlashRedirect`)
- Legacy URL maps (`redirections.ts` or similar)
- Internal rewrites to hidden route segments (e.g. internal page types)

## Safety

- Keep matchers as narrow as possible; document why each path is included.
- Do not put secrets or heavy data fetches in edge files.
- Changing edge routing affects **every** request — use `/plan` and call out SEO and cache impact.

# Files

Grep `export const config` and `matcher` before editing. Test at least: home, localized home, one deep slug, one API route.