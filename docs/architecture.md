# Architecture

cursor-engineering-kit is a **profile-based overlay installer** plus a **dogfood copy** in this repo’s `.cursor/`. Everything Cursor loads is plain files under `.cursor/` — no npm dependency for adopters, no plugin runtime.

---

## Design goals

1. **Token budget** — Only policy is always-on. Framework guidance attaches when globs or skill `paths` match.
2. **Deterministic safety** — Hooks duplicate the non-negotiable parts of `00-core-safety.mdc` so the agent cannot “talk past” them.
3. **Honest Next.js defaults** — Production apps often use `services/` + client `fetch` + route handlers more than greenfield Server Actions + Zod. Skills reflect that spectrum; they do not mandate one stack.
4. **Separation of duties** — Commands ritualize *when* to plan; skills ritualize *how*; readonly agents *audit* without editing.

---

## Four buckets

| Bucket | Mechanism | Loads when |
| --- | --- | --- |
| **Policy** | `00-core-safety.mdc`, hooks, `.cursorignore` | Every turn / every gated tool |
| **Context** | Glob rules `10–30`, `15`, skill `paths` | Matching files in scope |
| **Playbooks** | `SKILL.md`, `/commands` | Agent relevance or you type `/` |
| **Governance** | `agents/*.md`, optional MCP | Task dispatch; MCP after local copy |

```mermaid
flowchart TB
  subgraph policy [Policy]
    SAFETY[00-core-safety]
    HOOKS[hooks.json]
    IGNORE[cursorignore]
  end
  subgraph context [Context]
    RULES[glob rules]
    PATHS[skill paths]
  end
  subgraph playbooks [Playbooks]
    SKILLS[skills]
    CMDS[commands]
  end
  subgraph gov [Governance]
    AGENTS[readonly agents]
    MCP[mcp.json.example]
  end
  USER[Developer prompt] --> SAFETY
  USER --> RULES
  USER --> SKILLS
  USER --> CMDS
  TOOL[Tool use] --> HOOKS
  USER --> AGENTS
```

---

## Profiles = composition, not forks

```
profiles/base/                 # every install
        │
        ▼ merge (later wins on same path)
profiles/nextjs-app-router/    # optional overlay
        │
        ▼ install.mjs --target
   your-app/.cursor/
```

- **base** — TypeScript, planning, debugging, review agents, hooks, ignore, MCP template.
- **nextjs-app-router** — App tree layout, RSC, modular UI (incl. `containers/` and route `pages/`), Next playbooks, `bundle-auditor`.

The installer walks layers in order and merges file paths. `--dry-run` prints `COPY` / `SKIP` / `OVERWRITE`.

This repo’s `.cursor/` should match `base` + `nextjs-app-router` after a forced install from `profiles/`.

---

## Rules: context, not encyclopedia

| Rule | Scope | Intent |
| --- | --- | --- |
| `00-core-safety` | always | Secrets, git writes, destructive shell, no test spam, no type escapes |
| `10-strict-typescript` | `src/**/*.{ts,tsx}` | Types at boundaries |
| `15-app-tree-layout` | `src/app/**` | Colocated route UI, not legacy `pages/` router |
| `20-nextjs-rsc` | `app`, `lib`, `services` ts/tsx | Server-first data and imports |
| `30-modular-ui` | components, containers, route UI | Client leaves, Tailwind-friendly composition |

Rules stay under ~80 lines with one bad/good example. If a rule does not match your monorepo package paths, add **project-local** rules after install — do not inflate the shared kit.

---

## Skills: playbooks with scope

Skills are indexed by **description** (and optional **`paths`**). Cursor loads the body when the task matches — unlike always-apply rules.

| Class | Examples | Invocation |
| --- | --- | --- |
| Workflow | `task-slicer`, `bug-root-cause` | Auto |
| Next structure | `rsc-boundary`, `streaming-ux` | Auto + paths |
| Next data | `data-caching`, `data-graphql-rsc` | Auto + paths |
| Next mutations | `server-actions`, `route-handlers`, `client-mutations`, `forms-rhf` | Auto; pick the one that fits the repo |
| Next edge/product | `edge-request-routing`, `next-intl-locale`, `metadata-seo` | Auto + paths |
| Quality | `perf-cwv-audit` | Auto (readonly bias) |
| Risky | `app-migration` | **`disable-model-invocation: true`** — explicit `/app-migration` only |

Cross-links inside skills replace copy-paste between playbooks (e.g. mutations → `client-mutations` vs `forms-rhf`).

---

## Commands vs skills vs agents

| | Commands | Skills | Agents |
| --- | --- | --- | --- |
| **Trigger** | `/plan` etc. | Description + paths | Task tool by name |
| **Shape** | Fixed prompt | Adaptable procedure | Persona + constraints |
| **Side effects** | Agent follows text | Agent follows text | **readonly** reviewers |
| **Examples** | Wait for approval on `/plan` | Slice a feature | `code-reviewer` reports only |

---

## Hooks: policy enforcement

Project hooks run from the **app root**. Config requires `"version": 1` (Cursor 3.x).

| Event | Script | Notes |
| --- | --- | --- |
| `beforeShellExecution` | `block-dangerous-cmds.mjs` | `failClosed: true` |
| `preToolUse` | same | Shell / Read / Write payloads |
| `beforeReadFile` | same | `.env*` deny; `.env.example` allow |
| `afterFileEdit` | `post-edit-check.mjs` | `tsc --noEmit` if `tsconfig.json` exists; exit 0 always |

The blocker matches the **full command or path string** (strict). That is deliberate: demonstration and safety over argv nuance.

---

## Maintainer loop (specs → kit)

Internal surveys in [`specs/`](../specs/) describe real repos. Maintainers **generalize** patterns into `profiles/` — never ship customer names in rules/skills.

```
specs/*.md  →  extract pattern  →  profile change  →  dry-run  →  dogfood .cursor/
                                      ↓
                         adopters: optional project-local .mdc overlay
```

See [Pattern library](pattern-library.md) and [Maintainers](maintainers.md).