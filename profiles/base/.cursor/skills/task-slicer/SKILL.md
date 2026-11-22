---
name: task-slicer
description: Breaks a feature into focused ~30-minute implementation tasks with files, acceptance criteria, and dependencies. Use when scoping work, planning a feature, slicing a PR, or when the user asks to split, sequence, or size tasks.
---

# Task slicer

Turn a feature request into the smallest sequence of implementation tasks an agent can finish in about 30 minutes each. Do not start coding until the user approves the slice list.

## Steps

1. Inspect only the files needed to understand current behavior (routes, types, components, existing APIs).
2. Name the user-visible outcome in one sentence.
3. Split work into tasks that each touch a tight file set and leave the tree buildable.
4. Stop and wait for explicit approval before implementing any task.

## Task format

For every task, output:

```markdown
### T<n>: <short title>
- Files: <exact paths to create or edit>
- Depends on: <T# or none>
- Acceptance: <observable check, not "code looks good">
- Out of scope: <what this task must not do>
```

## Rules

- Prefer 3–8 tasks. Merge slices that cannot ship alone; split anything that mixes data, UI, and infra.
- Call out edge cases (empty states, auth, loading, failure) on the task that must handle them.
- Do not add test files unless the user asked for tests.
- Do not expand scope to refactors, drive-by cleanups, or unrelated files.
