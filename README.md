# cursor-engineering-kit

**Version-controlled agent behavior for your codebase** — not a prompt in someone’s head, not a megabyte `AGENTS.md` on every chat.

This kit installs into any repo as `.cursor/`: short rules, lazy skills, shared slash commands, readonly reviewers, and hooks that enforce safety **in the process**, not in the model’s memory.

It is built for teams shipping **Next.js App Router** apps with a **`src/`** tree, real data layers (`lib/`, `services/`, GraphQL or fetch), and mixed UI layouts (`components`, `containers`, colocated route `pages/`). Patterns come from production surveys stored in [`specs/`](specs/) — generalized in the kit, never branded per product.

---

## The problem this solves

| Without a harness | With this kit |
| --- | --- |
| Each dev re-explains stack, folders, and safety every session | Rules + skills encode “how we work here” |
| One huge doc in context every time | Globs and `paths` load only what matches open files |
| Agent commits, reads `.env`, or runs `rm -rf` | Hooks deny before the tool runs (`failClosed`) |
| Review and implement in the same noisy thread | `/plan` stops; readonly subagents audit |

Inspired by larger harness projects (e.g. ECC), but **Cursor-native only**: `.mdc`, `SKILL.md`, `hooks.json`, subagents — no extra runtime dependencies in the installer.

---

## Mental model (reframed)

Think in four buckets, not one flat “context dump”:

```
┌─────────────────────────────────────────────────────────────┐
│  POLICY     alwaysApply rules + hooks + .cursorignore        │
├─────────────────────────────────────────────────────────────┤
│  CONTEXT    glob rules + skill `paths` (what file am I in?)  │
├─────────────────────────────────────────────────────────────┤
│  PLAYBOOKS  skills (workflows the agent pulls when relevant) │
│             commands (/plan, /review, /type-fix)             │
├─────────────────────────────────────────────────────────────┤
│  GOVERNANCE readonly agents + optional MCP (${env:…} only)   │
└─────────────────────────────────────────────────────────────┘
```

One agent turn (simplified):

```
You prompt
  → Policy always on (safety)
  → Context attaches if your files match globs
  → Agent may load a playbook (skill) by description or you type /command
  → Hooks gate shell / read / write
  → You may spawn a readonly reviewer agent
```

Deep dive: [Architecture](docs/architecture.md). Pattern input from surveys: [Pattern library](docs/pattern-library.md).

---

## Quickstart

```bash
node bin/install.mjs --profile nextjs-app-router --target /path/to/your-app
```

| Flag | Meaning |
| --- | --- |
| `--profile base` | Policy, TypeScript, planning, review, hooks only |
| `--profile nextjs-app-router` | **Default** — base + App Router rules + Next playbooks |
| `--dry-run` | List copy/skip; write nothing |
| `--force` | Overwrite existing paths |

Reload Cursor. Try `/plan` before a non-trivial change.

Full adoption steps: [Adopting on an existing app](docs/adopting.md).

---

## What gets installed

| Profile | You get |
| --- | --- |
| **base** | Safety rule, strict TS rule, `task-slicer`, `bug-root-cause`, `/plan` `/review` `/type-fix`, `code-reviewer`, `security-reviewer`, hooks, `.cursorignore`, `mcp.json.example` |
| **nextjs-app-router** | All of **base**, plus layout/RSC/UI rules, **13 Next playbooks** (below), `bundle-auditor` |

Dry-run on a clean folder lists **31 files** for `nextjs-app-router`.

### Next playbooks (grouped)

**Structure & UI**

| Skill | When |
| --- | --- |
| `rsc-boundary` | Server vs client splits, serializable props |
| `streaming-ux` | `loading.tsx`, Suspense, error boundaries |

**Data & cache**

| Skill | When |
| --- | --- |
| `data-caching` | RSC fetch, `revalidate`, waterfalls |
| `data-graphql-rsc` | GraphQL / Apollo-style server reads in `lib/` / `services/` |

**Mutations** (pick what matches the repo)

| Skill | When |
| --- | --- |
| `server-actions` | Real `"use server"` usage |
| `route-handlers` | `app/api/**/route.ts` |
| `client-mutations` | Client `fetch` + services (common in mature apps) |
| `forms-rhf` | **Only if** `react-hook-form` is in use (Zod optional) |

**Edge & product**

| Skill | When |
| --- | --- |
| `edge-request-routing` | `middleware.ts`, `proxy.ts`, redirects |
| `next-intl-locale` | Domains, headers, `messages/` |
| `metadata-seo` | `generateMetadata`, OG, canonicals |
| `perf-cwv-audit` | Bundle, LCP/CLS, client leaks |

**Explicit only**

| Skill | When |
| --- | --- |
| `app-migration` | `/app-migration` — Pages → App Router plan, no auto bulk rewrite |

Which playbook? See the decision tree in [Pattern library](docs/pattern-library.md#which-playbook).

---

## For maintainers of this repo

1. **Surveys** live in [`specs/`](specs/) (not installed into apps).
2. Extract **reusable patterns** → update `profiles/nextjs-app-router/` (product-agnostic).
3. Sync dogfood: copy profile overlay to `.cursor/` or `install.mjs --force` against this repo root.

See [Pattern library](docs/pattern-library.md) and [Maintainers](docs/maintainers.md).

---

## Walkthrough & docs

- [10-minute demo](#ten-minute-walkthrough) below  
- [Architecture](docs/architecture.md) — profiles, hooks, skills vs commands vs agents  
- [Adopting](docs/adopting.md) — existing apps, conflicts, team rollout  
- [Pattern library](docs/pattern-library.md) — archetypes from surveys, kit vs project-local  
- [Integrations](docs/integrations.md) — optional MCP, OpenSpec  

<a id="ten-minute-walkthrough"></a>

### 10-minute walkthrough

| Min | Do | Point |
| --- | --- | --- |
| 0–1 | Policy + context diagram (above) | Four buckets, not one doc |
| 1–3 | `node bin/install.mjs --profile nextjs-app-router --dry-run` | **31** files |
| 3–5 | Agent tries commit / `rm -rf` | Hook deny; **Settings → Hooks** |
| 5–6 | Agent tries read `.env` | `beforeReadFile` + ignore |
| 6–8 | `/plan` small feature | Stops for approval |
| 8–9 | `code-reviewer` subagent | Readonly |
| 9–10 | Edit `src/app` vs `src/containers` | Different rules attach |

Hooks need a **trusted** workspace and `"version": 1` in `hooks.json`.

This repository **dogfoods** the merged profile in `.cursor/`.