---
name: type-fix
description: Resolve TypeScript errors without any, ts-ignore, or weakening the compiler
---

# /type-fix

Fix TypeScript errors properly. Do not silence the compiler.

## Process

1. Run `npx tsc --noEmit` if `tsconfig.json` exists in the project root. Use that output as the source of truth.
2. Fix errors at the boundary: add interfaces, narrow `unknown`, type return values, correct generics.
3. Re-run `npx tsc --noEmit` and report remaining errors (zero is the goal).

## Forbidden

- `any`
- `as any`
- `@ts-ignore`
- `@ts-expect-error` used to hide a real mismatch
- Disabling `strict` or related compiler flags
- Deleting valid code to make `tsc` pass
- Adding test files unless the user asked for tests

If a type cannot be expressed without a larger design change, stop, explain the mismatch, and wait for direction.
