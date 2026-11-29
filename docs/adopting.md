# Adopting on an existing app

Install the harness **into the app repo** (not into this kit repo). The app keeps its code; you add a versioned `.cursor/` layer.

---

## 1. Choose profile

| App shape | Profile |
| --- | --- |
| Next App Router, `src/`, possibly GraphQL, next-intl, containers | `nextjs-app-router` (default) |
| Non-Next or Next but you only want safety + TS + hooks | `base` |

When unsure, dry-run both and compare file lists.

---

## 2. Dry-run against the app root

From this kit repository:

```bash
node bin/install.mjs --profile nextjs-app-router --target /absolute/path/to/app --dry-run
```

Check:

- **COPY** list is what you expect (~31 files for full Next profile).
- **SKIP** lines mean you already have those paths — merge manually or use `--force` after backup.

---

## 3. Resolve conflicts before `--force`

| Existing in app | Action |
| --- | --- |
| No `.cursor/` | Install as-is |
| Partial `.cursor/rules` | Merge rules by filename; do not duplicate `alwaysApply: true` essays |
| Custom `hooks.json` | Merge hook **events** from kit config; keep your unrelated hooks |
| `mcp.json` with secrets | Kit installs only `mcp.json.example`; your `mcp.json` stays untouched |
| Different folder layout (no `src/`) | Install anyway; add local rules with correct globs |

---

## 4. Install

```bash
node bin/install.mjs --profile nextjs-app-router --target /absolute/path/to/app
```

Open the app in Cursor → **trust** the workspace → reload window.

Verify **Settings → Hooks** (no schema error; `version: 1`).

---

## 5. Team rollout

1. **Commit** `.cursor/` and `.cursorignore` so everyone gets the same behavior.
2. **Document** in the app README: start with `/plan`; reviewers are `code-reviewer` / `security-reviewer` / `bundle-auditor`.
3. **Clarify hooks**: they block **agent** git writes and `.env` access — developers can still use git in the terminal.
4. **Optional**: project-local rule “Our mutations use client fetch only” to steer away from `server-actions` skill noise.

---

## 6. Tune without forking the kit

Add files only in the **app**:

- `.cursor/rules/99-project.mdc` — brand-specific paths, CMS, package names
- Extra skills under `.cursor/skills/` for proprietary workflows

Pull kit updates by re-running installer with `--force` and re-merging your `99-*` rules.

---

## 7. Verify behavior (five minutes)

| Check | Expected |
| --- | --- |
| `/plan` | Lists files; waits for approval |
| Agent `git commit` | Hook deny |
| Read `.env` | Deny or not indexed |
| Edit `src/app` vs markdown | Different rules in Customize |
| `tsc` | May run after edits if `tsconfig.json` exists |

---

## 8. Optional MCP

Copy `.cursor/mcp.json.example` → `mcp.json` in the **app**. Use `${env:NAME}` only. See [integrations.md](integrations.md).

---

## Maintainer sync

When this kit repo changes profiles, bump apps with:

```bash
node bin/install.mjs --profile nextjs-app-router --target /path/to/app --force
```

Then re-apply project-local overlays.