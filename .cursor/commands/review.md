---
name: review
description: Audit current changes against active Cursor rules, skills, and safety hooks
---

# /review

Audit the current uncommitted or in-session changes. Prefer a readonly review; do not implement fixes unless the user asks.

## Process

1. Identify changed files from the conversation and, if allowed, read-only diff tools. Do not `git commit`, `git push`, or `git reset`.
2. Check every changed file against the **active** rules (core safety always; TypeScript / RSC / UI rules only when their globs match).
3. Flag hook-relevant issues: secrets, `.env*`, `any` / `@ts-ignore`, destructive shell, extra test files.
4. If a matching review subagent exists (`code-reviewer`, `security-reviewer`, `bundle-auditor`), dispatch it as a readonly Task rather than reviewing only in this thread.

## Report

- **Blocking** — must fix before merge
- **Should fix** — correctness, types, or rule violations
- **Nits** — optional
- **Compliant** — rules that were checked and passed

Cite file paths. Do not invent files you did not inspect.
