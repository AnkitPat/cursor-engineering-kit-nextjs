# Architecture

cursor-engineering-kit is a **Cursor-native** harness: it uses only primitives Cursor already loads from `.cursor/` (rules, skills, commands, agents, hooks, ignore, MCP). Profiles are the source of truth; this repo’s `.cursor/` is the merged `base` + `nextjs-app-router` overlay so the kit dogfoods itself.

```
Prompt
  -> Rules     glob-scoped .mdc (always-on safety is the exception)
  -> Skill     lazy SKILL.md selected by description or /
  -> Hooks     hooks.json scripts on stdin JSON (deny/allow)
  -> Subagent  readonly .cursor/agents/*.md
```

## Why this layering

| Concern | Primitive | Token / safety behavior |
| --- | --- | --- |
| Always-on policy | `00-core-safety.mdc` (`alwaysApply: true`) | Small, concrete, duplicated in hooks so the model cannot talk past it |
| Language / framework | glob rules (`10`, `20`, `30`) | Attached only when matching files are in play |
| Deep workflow | skills | Description is indexed; body loads when the agent (or `/skill`) chooses it |
| Repeatable prompt | commands | `/plan`, `/review`, `/type-fix` — no extra always-on tokens |
| Isolated audit | agents | Separate Task with `readonly: true` |
| Deterministic gate | hooks | Process-level deny, `failClosed: true` on the blocker |
| Index privacy | `.cursorignore` | Secrets, lockfiles, and build artifacts never enter @ context |
| Optional tools | `mcp.json.example` | Copy locally; values are `${env:NAME}` only |

Globs beat a single always-on `AGENTS.md` because a Tailwind component edit should not pay for RSC page rules, and a markdown doc should not pay for TypeScript interfaces.

## Profiles and the installer

`bin/install.mjs` copies files from `profiles/<layer>/` into `--target`.

- `base` — safety, TypeScript, task-slicer, bug-root-cause, commands, code-reviewer, security-reviewer, hooks, ignore, MCP example
- `nextjs-app-router` (default) — copies `base`, then overlays RSC + UI rules, Next.js skills (`rsc-boundary`, `server-actions`, `data-caching`, `route-handlers`, `metadata-seo`, `streaming-ux`, `forms-rhf`, `perf-cwv-audit`, and explicit `app-migration`), and `bundle-auditor`

Same relative path in the overlay replaces the base file. Existing target files are skipped unless `--force`. `--dry-run` prints `COPY` / `SKIP` / `OVERWRITE` and writes nothing.

## Hook event map

Project hooks run from the **project root**. Commands are `node .cursor/hooks/...` so they do not depend on the executable bit.

| Event | Script | Role |
| --- | --- | --- |
| `beforeShellExecution` | `block-dangerous-cmds.mjs` | Deny `git commit` / `push` / `reset`, `rm -rf`, `.env*` in the command string |
| `preToolUse` | `block-dangerous-cmds.mjs` | Same policy on Shell / Read / Write payloads (`command`, `path`, `file_path`, `target_file`) |
| `beforeReadFile` | `block-dangerous-cmds.mjs` | Deny reading `.env*` (`file_path`). `.env.example` is allowed |
| `afterFileEdit` | `post-edit-check.mjs` | If `tsconfig.json` exists in cwd, run `npx tsc --noEmit` (fail-open, always exit 0) |

`hooks.json` sets `"version": 1` (required for project hooks on Cursor 3.x). The blocker uses `failClosed: true` so a crash or invalid JSON cannot fail open.

The blocker reads one JSON object on stdin, writes `{ "permission": "allow" \| "deny", ... }` on stdout, and uses **exit 2** on deny (Cursor’s permission-hook convention).

Matching is **strict on the full command / path string**, not a parsed argv. A shell line that merely *mentions* `git commit` or `.env.local` is denied. That is intentional for the team demo: prompt rules can be ignored; this cannot. `.env.example` and `mcp.json.example` are the allow-list exceptions.

### What to open during a walkthrough

- **Settings → Hooks** — project hooks loaded, `version: 1`, last deny reason
- **Customize → Rules / Skills / Commands / Agents** — glob rules vs always-on `00-core-safety`
- `.cursor/hooks.json` — `failClosed: true` on the blocker so a crash cannot fail open

If hooks do not run: trust the workspace, confirm `"version": 1` in `.cursor/hooks.json`, reload the window. Cloud agents pick up project hooks; user-level `~/.cursor/hooks.json` is not required.

## Skills vs commands vs agents

- **Skill** — a procedure the model should adapt (slice a feature, hunt a bug, audit CWV, wire RHF). Use `paths` to scope Next skills to `src/app` / `src/components`. Set `disable-model-invocation: true` for risky one-offs (`app-migration`). Keep `SKILL.md` short; link sibling skills by name instead of duplicating checklists.
- **Command** — a fixed prompt you invoke with `/`. `/plan` must stop for approval. `/type-fix` must not use `any` or `@ts-ignore`.
- **Agent** — a named subagent with a tighter tool surface. Reviewers here are `readonly: true` so an audit cannot “fix” the tree while reporting.

## Dogfood

After clone, this repository already contains the merged `.cursor/` tree. Re-running the installer against `.` with `--force` refreshes it from `profiles/`.
