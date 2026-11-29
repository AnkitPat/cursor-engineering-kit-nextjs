---
name: forms-rhf
description: Builds react-hook-form UIs with Tailwind for Next.js — Server Actions or Route Handler POST, Zod resolvers, and minimal client boundaries. Use when adding forms, validation, or wiring RHF to mutations.
paths:
  - src/components/**/*
  - src/app/**/*
---

# Forms (react-hook-form)

Use when **`react-hook-form` is already a dependency** or the user asks for RHF. If the app posts via `fetch` + services only, use **client-mutations** instead.

Styling: **Tailwind** plus existing global/theme CSS in the repo. Keep the form in a client leaf.

Zod resolvers are **optional** — many codebases use rule objects in `constants.ts` or manual validation; match the repo.

## Choose a submit path

| Pattern | When |
| --- | --- |
| **RHF + Server Action** | Same-app forms, progressive enhancement optional, field errors from action state |
| **RHF + Route Handler** | JSON API, mobile client, or explicit `fetch('/api/...')` contract |

## Client shell (both patterns)

```tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function ProfileForm({ defaultValues }: { defaultValues: FormValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  // Server Action: useFormState + action prop, or submit handler calling startTransition + action
  // API: handleSubmit(async data => { const res = await fetch('/api/profile', { method: 'POST', body: JSON.stringify(data) }); ... })
}
```

## Rules

- Page stays a Server Component; import `ProfileForm` as the client child.
- Duplicate validation: Zod on the client for UX, **same schema** on the server for security.
- Map server field errors into `setError` when using API routes; use returned `fieldErrors` with Server Actions.
- Do not put `SECRET_*` env vars in the client bundle.

See **server-actions** and **route-handlers** for server-side halves.