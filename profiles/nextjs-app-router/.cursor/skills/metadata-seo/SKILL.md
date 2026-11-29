---
name: metadata-seo
description: Implements generateMetadata, Open Graph, canonical URLs, and sitemap-friendly patterns for Next.js App Router. Use when adding page titles, social previews, SEO, or structured metadata for marketing or content routes.
paths:
  - src/app/**/*
---

# Metadata & SEO

Metadata lives on the **server** (`generateMetadata` or static `export const metadata`).

## Checklist

1. **Title** — unique per route; use `template` in root layout when helpful.
2. **Description** — one clear sentence; no keyword stuffing.
3. **Open Graph** — `openGraph.title`, `description`, `url`, `images` with absolute URLs.
4. **Canonical** — `alternates.canonical` when duplicate URLs exist.
5. **Robots** — explicit `robots` for staging or noindex pages.

## Dynamic routes

```ts
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem(params.id);
  if (!item) return { title: 'Not found' };
  return {
    title: item.title,
    description: item.summary,
    openGraph: { title: item.title, description: item.summary, images: [item.ogImage] },
  };
}
```

Do not fetch metadata inside client components. For JSON-LD, inject a small server component with a `<script type="application/ld+json">` and a typed object.

Pair with **data-caching** when `generateMetadata` duplicates page fetch — share a loader.