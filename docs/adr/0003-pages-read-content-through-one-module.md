---
status: accepted, implemented in phase 1; the Payload adapter and caching landed in phase 3a
---

# Pages read content only through `src/lib/content`

Every page, the sitemap and metadata read content through one server-only module that returns plain serialisable data, never JSX. The module has a `ContentSource` interface (`source.ts`) and a local adapter (`local.ts`) that wraps today's files: the data in `src/lib/content/local-data` and the MDX posts. Later a Payload adapter implements the same interface, so the backend can be swapped without touching pages. Client components never import content; they receive props from server parents and may only `import type` from `@/lib/content/types`.

## Consequences

- `src/lib/content/index.ts` is the only import path for content. It is marked `server-only`, so a client component importing it fails the build. Its functions are wrapped in React `cache()` to dedupe within a request.
- A Biome `noRestrictedImports` rule (see `biome.json`) fails the lint when code outside `src/lib/content/**` imports the local adapter or `local-data`.
- Site configuration (`src/resources/config.ts`: host, site URL, routes) is not content and is still imported directly.
- Rich text is a small Lexical-like `RichTextDocument` (paragraphs, headings, lists, quotes, code, images, links), rendered by `RichText`. `src/lib/content/lexical.ts` maps Payload's editor JSON to it. `Post.body` stays a union of `mdx` and `richtext`; the local adapter still returns `mdx`, the Payload adapter `richtext`.

## Phase 3a: the Payload adapter

- `CONTENT_SOURCE=payload` (default) or `local` picks the source in `index.ts`. The local adapter and `local-data` are kept: they are the input of `scripts/migrate-content.ts`, a source an operator can switch to by hand when the database is unavailable (nothing falls back automatically), and the reference for the HTML parity check.
- Reads are cached with `unstable_cache` under the tags in `src/lib/content/tags.ts` (plus `media`), which the Payload hooks revalidate, so the public pages stay static and only an edit causes a database read. `cacheComponents` / `'use cache'` was tried first and rejected: it refuses the Spotify routes' `revalidate` export and would force Suspense boundaries around the footer clock and every client hook.
- In Next.js draft mode (`/api/draft`, owner session required) the adapter reads drafts uncached, for Live Preview.
- Admin redirects are looked up in `src/lib/content/redirects.ts` only when a URL would 404 (a catch-all route, and the post page for an unknown slug), from one list cached under the `redirects` tag.
