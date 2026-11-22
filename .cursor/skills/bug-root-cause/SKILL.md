---
name: bug-root-cause
description: Diagnoses bugs with a repro, isolate, then minimal-fix workflow. Use when something is broken, a test or typecheck fails, a regression appears, or the user asks to debug, find root cause, or fix a defect.
---

# Bug root cause

Fix the defect, not the neighborhood. Follow this order and skip steps only when already proven.

## 1. Repro

- Restate the expected vs actual behavior in one pair of sentences.
- Capture a minimal repro: command, route, input, or UI steps. Include error text verbatim.
- If you cannot repro, stop and ask for the missing input. Do not guess-fix.

## 2. Isolate

- Trace the failing path with reads and targeted logs or types — not repo-wide edits.
- Name the first function, module, or contract that disagrees with reality.
- Record why neighboring code is *not* the cause (one line each).

## 3. Minimal fix

- Change the smallest surface that makes the repro pass.
- Do not refactor, rename, or "while we're here" cleanups.
- Do not add `any`, `@ts-ignore`, or new test files unless the user asked for tests.
- After the fix, re-run the original repro (or `npx tsc --noEmit` if it was a type error) and report what you ran and what changed.

## Report

```markdown
- Repro: ...
- Root cause: ...
- Fix: <files and the one behavior change>
- Verified by: <command or observation>
```
