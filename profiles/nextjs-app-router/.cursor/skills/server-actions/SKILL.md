---
name: server-actions
description: Implements and reviews Next.js Server Actions for mutations — forms, validation, revalidation, and auth checks. Use when adding or changing server actions, form submissions, or cache invalidation after writes.
paths:
  - src/app/**/*
  - src/actions/**/*
---

# Server Actions

Mutations run on the server. Treat every action like a public POST endpoint.

Many repos use **few or no** Server Actions; mutations live in `src/services/**` or **client-mutations** + route handlers instead. Use this skill only when adding or changing `"use server"` code.

## Checklist

1. Mark with `'use server'` at the top of the file or inline on the function (one pattern per file — stay consistent with the repo).
2. **Auth** — verify session inside the action; never trust hidden form fields for identity.
3. **Validate** — Zod (or equivalent) on the server; return structured field errors for forms.
4. **Revalidate** — `revalidatePath` / `revalidateTag` for the UI that must refresh; be specific, not blanket.
5. **Errors** — return `{ ok: false, message }` or field map; do not throw for expected validation failures unless the app already does.

## Do not

- Call Server Actions from `useEffect` for reads — use RSC `fetch` / loaders instead.
- Pass non-serializable values as action arguments.
- Import client-only modules into the action file.

## Minimal shape

```ts
'use server';

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  // auth + write
  revalidatePath('/settings');
  return { ok: true };
}
```

For react-hook-form wiring, use **forms-rhf**.