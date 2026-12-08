# Pages read content only through `src/lib/content`

Every page, the sitemap and metadata read content through one server-only module that returns plain serialisable data, never JSX. The module has a local adapter (today's files) and a Payload adapter, so pages were migrated before the CMS existed, and the backend can be swapped without touching pages. Client components never import content; they receive props from server parents.
