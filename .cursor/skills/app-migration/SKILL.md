---
name: app-migration
description: Pages Router to App Router migration checklist — routing, data fetching, layouts, and API moves. Use only when explicitly migrating pages/ to app/ or when the user asks for a Pages → App Router plan.
disable-model-invocation: true
---

# Pages → App Router migration

Explicit invocation only. Produce a plan; do not bulk-rewrite without approval.

## Phase 0 — Inventory

- List `pages/` routes, `_app`, `_document`, API routes under `pages/api`.
- Note `getServerSideProps`, `getStaticProps`, `getInitialProps`, and client-only pages.

## Phase 1 — Parallel app tree

- Create `app/` with `layout.tsx` and one pilot route.
- Move shared providers to the smallest client boundary (`'use client'` provider shell only).
- Keep `pages/` until each route has an `app/` equivalent and traffic is validated.

## Mapping

| Pages | App Router |
| --- | --- |
| `pages/foo.tsx` | `app/foo/page.tsx` |
| `pages/foo/[id].tsx` | `app/foo/[id]/page.tsx` |
| `pages/api/x.ts` | `app/api/x/route.ts` |
| `getStaticProps` | RSC fetch + `generateStaticParams` / caching |
| `getServerSideProps` | RSC fetch with `cache: 'no-store'` or dynamic segment |

## Risks to call out

- `useRouter` from `next/router` → `next/navigation`.
- Images and `Link` import paths unchanged but layouts differ.
- Middleware and auth cookie paths may move with route structure.

## Deliverable

Numbered migration waves (~30 min each) with **Files**, **Acceptance**, **Depends on**. Stop after the plan unless the user approves.