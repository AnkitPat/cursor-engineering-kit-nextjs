# Maintainers

How to evolve cursor-engineering-kit using internal surveys without turning the kit into a per-customer fork.

---

## Repositories of truth

| Path | Role |
| --- | --- |
| `profiles/base/` | Universal overlay |
| `profiles/nextjs-app-router/` | Next overlay (wins on path conflicts) |
| `.cursor/` in this repo | Dogfood — should match merged install |
| `specs/` | **Input only** — raw harvests, not shipped (`package.json` `files` is `bin` + `profiles`) |
| `docs/pattern-library.md` | **Output** — generalized patterns adopters can read |

Never put customer product names in `profiles/` rule or skill text.

---

## Harvest → pattern → profile

1. **Harvest** — In a production app (read-only), produce a markdown survey (see template below). Save as `specs/<codename>-repo-report.md`. Codename can be internal; strip from public kit releases if needed.

2. **Extract** — Ask: “Did we see this in more than one survey?”
   - No → document under “project-local after install” in pattern library; skip kit change.
   - Yes → generalize (paths, skill, rule glob).

3. **Implement** — Edit `profiles/nextjs-app-router/` (or `base/`). Keep rules &lt; 80 lines. Keep skills focused; link siblings.

4. **Verify**
   ```bash
   node bin/install.mjs --profile nextjs-app-router --target /tmp/cek-verify --dry-run
   wc -l profiles/**/rules/*.mdc
   ```

5. **Dogfood** — Copy overlay to `.cursor/` or install with `--force` on kit root.

6. **Document** — Update `docs/pattern-library.md` (archetypes, decision tree), not individual spec filenames in README.

---

## Harvest template (for app chats)

Ask the target app’s Agent (read-only):

- Repo map: package manager, Next version, `src/` vs root `app/`
- Paths: app, components, containers, lib, services, api routes
- Data: RSC, GraphQL, fetch, cache style
- Mutations: SA, route handlers, client fetch, RHF, Zod or not
- i18n & edge: middleware vs proxy
- Existing `.cursor/` if any
- Gaps vs default kit globs (`src/app`, `containers`, etc.)

Store result in `specs/`. Do not commit secrets from harvests.

---

## Skill design rules

- **Auto** by default; **explicit** only for migrations or destructive workflows.
- Use **`paths`** on Next skills to avoid loading GraphQL guidance during a CSS edit.
- Prefer **spectrum skills** (`client-mutations` vs `server-actions`) over one “true way”.
- Cross-reference in SKILL bodies; do not duplicate full checklists.

---

## When to add a new profile

Add a new profile name (e.g. `nextjs-monorepo`) only when overlays conflict with `nextjs-app-router` for **most** adopters. Otherwise use broader globs in one overlay + pattern-library notes.