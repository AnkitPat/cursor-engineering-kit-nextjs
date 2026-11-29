---
name: next-intl-locale
description: Configures next-intl with segment or domain-based locale, messages JSON, and server locale helpers. Use when editing i18n request config, messages/, locale cookies, or Akamai or host header locale mapping.
paths:
  - src/i18n/**/*
  - messages/**/*
  - src/**/locale.ts
---

# next-intl & locale

Apps differ: `[locale]` in the URL, **domain per locale**, or **headers** (CDN / edge). Read the repo before changing routing.

## Checklist

1. Find the plugin entry (`createNextIntlPlugin` → request config path).
2. Locate **message sources** (`messages/*.json`, CDN fetch, merged fallbacks).
3. Trace **locale resolution** — middleware, `proxy.ts`, or server `getUserLocale` (cookies / headers).
4. Server Components use `getTranslations` / `getMessages` — not client `useEffect` for initial copy.
5. Server Actions or services that set locale cookies must stay server-only.

## Do not

- Hard-code a locale list that contradicts `config` or domain maps.
- Put translation JSON with secrets — messages are usually public strings.

Pair with **edge-request-routing** when locale is decided at the edge.