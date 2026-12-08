---
status: accepted (not yet implemented; planned for migration phase 1)
---

# Pages read content only through `src/lib/content`

Every page, the sitemap and metadata will read content through one server-only module that returns plain serialisable data, never JSX. The module gets a local adapter (today's files in `src/resources`, `src/configs` and the MDX posts) and later a Payload adapter, so pages can be migrated before the CMS exists, and the backend can be swapped without touching pages. Client components never import content; they receive props from server parents. Until phase 1 lands, pages still import those files directly.
