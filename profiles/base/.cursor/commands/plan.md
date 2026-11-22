---
name: plan
description: Inspect relevant files, list exact changes and edge cases, then wait for approval before editing
---

# /plan

Inspect the request and the current tree. Produce an implementation plan. Do **not** edit files, run mutating shell, or start implementation.

## Required output

1. **Goal** — one sentence.
2. **Files to inspect** — paths you actually opened (or will open) and why.
3. **Exact changes** — for each file: create / modify / delete, and the behavior change in that file.
4. **Edge cases** — empty, error, auth, loading, and backward-compat cases the change must handle.
5. **Out of scope** — work you are deliberately not doing.
6. **Risks** — what could break adjacent routes or shared state.

Then **stop** and wait for the user to approve, reject, or adjust the plan. Only implement after explicit approval.
