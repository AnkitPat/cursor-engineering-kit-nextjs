# Pattern library

This document is the **reframed output** of internal repo surveys ([`specs/`](../specs/)). Adopters read this to understand *why* the Next profile looks the way it does. The installer never copies `specs/` into apps.

Surveys answer: *What do mature Next 16 App Router codebases actually do?*  
The kit answers: *What should the agent assume by default before project-specific rules?*

---

## Archetype: `src/`-first App Router

Most surveyed apps match this shape:

```
src/app/           route groups, page.tsx, route handlers
src/app/**/pages/  colocated route UI (NOT Pages Router)
src/components/    shared UI
src/containers/    large feature areas (header, price grid, profile)
src/lib/           clients, GraphQL, HTTP, cache helpers
src/services/      auth, locale, API surface
src/types/         interfaces; Zod often absent
messages/          next-intl JSON (sometimes CDN merge)
middleware.ts OR proxy.ts   locale / redirects
```

The **nextjs-app-router** profile targets this archetype. Deviations (root `app/`, no `src/`, feature packages) get **project-local** rules after install.

---

## Spectrum: where mutations live

Do not assume one pattern. The kit provides **parallel playbooks**:

```mermaid
flowchart LR
  subgraph server [Server]
    SA[server-actions]
    RH[route-handlers]
  end
  subgraph client [Client]
    CM[client-mutations]
    RHF[forms-rhf]
  end
  SA --> RHF
  RH --> CM
  RH --> RHF
```

| Pattern | Signals in repo | Playbook |
| --- | --- | --- |
| Server Actions | `"use server"` beyond locale/helpers | `server-actions` |
| BFF routes | `src/app/api/**/route.ts`, reCAPTCHA, POST handlers | `route-handlers` + often `client-mutations` |
| Service layer POSTs | `src/services/*.ts` from client components | `client-mutations` |
| RHF | `react-hook-form` in `package.json` | `forms-rhf` (Zod optional) |

**Validation** is often manual rules in `constants.ts` or `*.d.ts`, not Zod. Do not add Zod-only guidance unless the repo already uses it.

---

## Spectrum: locale & edge

| Style | Signals | Playbook |
| --- | --- | --- |
| `[locale]` segment | `src/app/[locale]/` | `next-intl-locale` + RSC rules |
| Domain / header locale | `proxy.ts`, Akamai headers, cookie locale | `edge-request-routing` + `next-intl-locale` |
| `middleware.ts` | Classic middleware file | `edge-request-routing` |

Read the repo before changing redirects — trailing-slash config and proxy interact.

---

## Spectrum: server data

| Style | Signals | Playbook |
| --- | --- | --- |
| `fetch` + services | `apiFetch`, heavy `src/services/api.ts` | `data-caching`, `20-nextjs-rsc` |
| GraphQL / Apollo in RSC | `queryGraphQL`, `src/lib/graphql/**` | `data-graphql-rsc` |
| Tag-based cache | `revalidateTag` in repo | `data-caching` (tags section) |
| Mostly `no-store` | grep-heavy in services | `data-caching` (do not prescribe tags) |

---

## UI layout spectrum

| Location | Rule / skill |
| --- | --- |
| `src/components` | `30-modular-ui` |
| `src/containers` | same rule glob |
| `src/app/**/pages/**` | `15-app-tree-layout`, `30-modular-ui` |
| Tailwind + global CSS / SCSS | Skills say “match repo”; rule does not forbid SCSS |

Mixed default vs named exports in legacy folders: rules prefer named exports for **new** code; match the folder when editing legacy.

---

## Which playbook?

```
Editing a page.tsx / layout?
  → rsc-boundary, data-caching or data-graphql-rsc, metadata-seo

Adding a form?
  → grep react-hook-form → yes: forms-rhf ; no: client-mutations
  → server action in scope? → also server-actions

New API route or webhook?
  → route-handlers

Locale / redirect oddity?
  → edge-request-routing, next-intl-locale

Slow or fat client bundle?
  → perf-cwv-audit, bundle-auditor agent

Migrating from pages/?
  → explicit /app-migration only
```

---

## Kit responsibility vs project-local

| Keep in shared kit | Keep in the app repo after install |
| --- | --- |
| Generic globs for `src/app`, `containers`, `lib`, `services` | CMS-specific folders (`cms-ui`, studio paths) |
| Mutation playbooks (full spectrum) | “We never use Server Actions” — local rule note |
| Safety hooks | Team policy on agent `git` (hooks block agent only) |
| `/plan` / `/review` | Jira, OpenSpec links in project commands |

---

## Updating the library

1. Add a survey under `specs/` (read-only harvest template in [Maintainers](maintainers.md)).
2. Ask: is this **one repo quirk** or **repeated across surveys**?
3. Repeated → adjust `profiles/nextjs-app-router/` (rules or skills), never customer names in user-facing text.
4. `node bin/install.mjs --profile nextjs-app-router --dry-run` — expect file count to change only when adding/removing artifacts.
5. Refresh dogfood `.cursor/`.

---

## Privacy

Surveys may mention env files, CI, and internal URLs. Treat `specs/` as internal engineering notes; omit from public releases if needed.