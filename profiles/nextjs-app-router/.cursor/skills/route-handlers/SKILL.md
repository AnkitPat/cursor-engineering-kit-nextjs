---
name: route-handlers
description: Designs and reviews Next.js Route Handlers in app/api — HTTP methods, webhooks, auth, and when to prefer Server Actions instead. Use when creating or changing app/api routes, webhooks, or third-party callbacks.
paths:
  - src/app/api/**/*
---

# Route Handlers

Use `src/app/api/**/route.ts` for HTTP-shaped integrations: webhooks, mobile clients, OAuth callbacks, or services that must speak REST.

## Prefer Server Actions when

- The only caller is your own form in the same app.
- You do not need custom headers, streaming binary, or non-form payloads.

## Handler checklist

1. Export `GET` / `POST` / etc. with explicit method — no catch-all unless required.
2. **Auth** — verify session, signed headers, or webhook secrets before work.
3. **Parse + validate** body (Zod) before DB writes.
4. Return `Response.json` with correct status; do not leak stack traces.
5. Rate-limit or idempotency for webhooks when duplicates are possible.

## Types

Keep request/response types in `src/lib` or next to the route; no `any` on parsed JSON.

```ts
export async function POST(req: Request): Promise<Response> {
  const body: unknown = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid body' }, { status: 400 });
  // ...
  return Response.json({ ok: true });
}
```

For browser forms with RHF posting JSON, see **forms-rhf** (API path).