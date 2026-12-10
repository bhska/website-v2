---
status: accepted, implemented in phase 1
---

# Pages read content only through `src/lib/content`

Every page, the sitemap and metadata read content through one server-only module that returns plain serialisable data, never JSX. The module has a `ContentSource` interface (`source.ts`) and a local adapter (`local.ts`) that wraps today's files: the data in `src/lib/content/local-data` and the MDX posts. Later a Payload adapter implements the same interface, so the backend can be swapped without touching pages. Client components never import content; they receive props from server parents and may only `import type` from `@/lib/content/types`.

## Consequences

- `src/lib/content/index.ts` is the only import path for content. It is marked `server-only`, so a client component importing it fails the build. Its functions are wrapped in React `cache()` to dedupe within a request.
- A Biome `noRestrictedImports` rule (see `biome.json`) fails the lint when code outside `src/lib/content/**` imports the local adapter or `local-data`.
- Site configuration (`src/resources/config.ts`: host, site URL, routes) is not content and is still imported directly.
- Rich text (Experience descriptions) is a small Lexical-like `RichTextDocument`, rendered by `RichText`. Posts keep MDX source until the CMS migration (`Post.body` is a union of `mdx` and `richtext`).
- Phase 3 adds `use cache` with `cacheTag` per collection in `index.ts` (tag names are in `src/lib/content/tags.ts`, and the Payload hooks revalidate them), then switches the source to Payload.
