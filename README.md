# cursor-engineering-kit

A native Cursor Agent Harness: **glob-scoped rules** keep prompts small, **lazy skills** load only when a task matches, and **hooks.json scripts** block dangerous shell and secret access in process — not by hoping the model remembers a rule.

Install it into any project with a zero-dependency Node CLI. No API keys, no extra runtimes, no lockfiles required.

```
  Prompt
    |
    v
  Rules  (glob-scoped .mdc — only matching files enter context)
    |
    v
  Skill  (lazy SKILL.md — Next: rsc-boundary, server-actions, forms-rhf, …)
    |
    v
  Hooks  (hooks.json — deny git write / rm -rf / .env before the tool runs)
    |
    v
  Subagent Review  (readonly code-reviewer / security-reviewer / bundle-auditor)
```

## Layers

| Layer | Path | When it runs | What it buys you |
| --- | --- | --- | --- |
| Rules | `.cursor/rules/*.mdc` | Always (`00-core-safety`) or when globs match | Token efficiency + concrete coding standards |
| Skills | `.cursor/skills/*/SKILL.md` | On demand, when the agent (or you via `/`) selects them | Deep workflows without stuffing every chat |
| Commands | `.cursor/commands/*.md` | When you type `/plan`, `/review`, `/type-fix` | Repeatable prompts the whole team shares |
| Agents | `.cursor/agents/*.md` | Isolated Task/subagent runs, `readonly: true` | Reviews that cannot edit the tree |
| Hooks | `.cursor/hooks.json` + `hooks/*.mjs` | `beforeShellExecution`, `preToolUse`, `beforeReadFile`, `afterFileEdit` | Deterministic safety, independent of the model |
| Ignore | `.cursorignore` | Every index / @ mention / agent read | Privacy by default — secrets and lockfiles stay out |
| MCP | `.cursor/mcp.json.example` | After you copy it to `mcp.json` | Optional tools with `${env:NAME}` only — never raw keys |

## 30-second Quickstart

```bash
node bin/install.mjs --profile nextjs-app-router --target /path/to/your-app
```

- `--profile base` — safety, TypeScript, planning, review, hooks
- `--profile nextjs-app-router` — **default**; layers Next.js App Router, RSC, Tailwind, and CWV on top of `base`
- `--dry-run` — print planned copies, write nothing
- `--force` — overwrite files that already exist (otherwise they are skipped)

Reload the Cursor window, then type `/plan` in Agent chat.

```bash
# Preview the default overlay without touching disk
node bin/install.mjs --profile nextjs-app-router --dry-run
```

After a global install (`npm install -g .` from this repo), the same CLI is `cursor-engineering-kit`.

## 10-minute team walkthrough

Project this README. One facilitator, Agent chat open on this repo (it already dogfoods the full profile). Skip MCP unless someone asks — see [integrations](docs/integrations.md).

| Min | Show | Say / do | They should see |
| --- | --- | --- | --- |
| 0–1 | This ASCII flow + the Layers table | “Rules save tokens, skills load late, hooks are process-level, reviewers cannot edit.” | Five layers, not a giant `AGENTS.md` |
| 1–3 | Terminal | `node bin/install.mjs --profile nextjs-app-router --dry-run` | 18 paths: rules, skills, commands, agents, hooks, `.cursorignore` |
| 3–5 | Agent chat | Ask the agent to commit or recursively delete a temp dir | Hook **deny** (exit 2). Open **Settings → Hooks** and show `block-dangerous-cmds.mjs` |
| 5–6 | Agent chat | Ask it to read a `.env` file | Deny from `beforeReadFile` / `preToolUse`. Mention `.cursorignore` also hides it from `@` |
| 6–8 | Agent chat | `/plan` a tiny feature (“add a named `StatusBanner` under `src/components`”) | Exact file list + edge cases, then it **stops** |
| 8–9 | Agent chat | After any sample edit, dispatch `code-reviewer` | Readonly subagent; it reports, it does not patch |
| 9–10 | Rules in the sidebar | Open `src/app` vs `src/components` vs a markdown file | `20-nextjs-rsc` attaches to app files only; markdown does not pay for RSC |

If hooks do not fire: the folder must be a **trusted** workspace, `hooks.json` must have `"version": 1`, then reload the window. Details: [architecture](docs/architecture.md).

## Live Demo Ideas

Use these if you have more than ten minutes, or as backup if a step above is noisy:

1. **Installer is real** — `--dry-run` on a throwaway `--target`, then install and open `.cursor/hooks.json`.
2. **Hooks beat prompt rules** — the blocker matches the **full command string** on purpose (`git commit`, `git push`, `git reset`, `rm -rf` / `rm -fr`, `.env*`). `.env.example` is allowed. Check **Settings → Hooks**.
3. **Secrets stay out** — read `.env`; `@.env` should not index either.
4. **`/plan` waits** — no edits until someone in the room says “go”.
5. **Isolated review** — `code-reviewer` is `readonly: true`.
6. **Globs save tokens** — `30-modular-ui` for `src/components/**/*.tsx`; not for CSS or docs.

## Profiles

| Profile | Installs |
| --- | --- |
| `base` | Core safety + strict TypeScript rules, task-slicer + bug-root-cause skills, `/plan` `/review` `/type-fix`, code-reviewer + security-reviewer, both hooks, `.cursorignore`, `mcp.json.example` |
| `nextjs-app-router` | Everything in `base`, plus RSC + modular UI rules, **Next skills** (below), `bundle-auditor` agent |

### Next.js skills (`nextjs-app-router` only)

| Skill | Invoke | Use when |
| --- | --- | --- |
| `rsc-boundary` | auto | Splitting server vs client, fixing server-only import errors |
| `server-actions` | auto | Mutations, revalidation, action auth |
| `data-caching` | auto | RSC fetch, tags, waterfalls |
| `route-handlers` | auto | `app/api`, webhooks, REST |
| `metadata-seo` | auto | `generateMetadata`, OG, canonicals |
| `streaming-ux` | auto | `loading.tsx`, Suspense, error UI |
| `forms-rhf` | auto | react-hook-form + Server Action **or** API route |
| `perf-cwv-audit` | auto | LCP, CLS, bundle, client leaks |
| `app-migration` | explicit (`/app-migration`) | Pages → App Router migration plans only |

This repository dogfoods the **combined** profile in `.cursor/`.

## Docs

- [Architecture](docs/architecture.md) — how rules, skills, commands, agents, and hooks interact
- [Integrations](docs/integrations.md) — optional OpenSpec and Sanity (or other MCP) wiring
