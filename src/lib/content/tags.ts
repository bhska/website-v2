// Cache tags for CMS content, one per collection or global. The Payload revalidation hooks
// (src/lib/payload/revalidate.ts) invalidate these, and the Payload content adapter tags its
// reads with the same names (`cacheTag(CONTENT_TAGS.works)`). No imports and no `server-only`
// marker, so Payload hooks and server code can both import it.
export const CONTENT_TAGS = {
  works: 'works',
  experiences: 'experiences',
  awards: 'awards',
  certificates: 'certificates',
  galleryItems: 'gallery-items',
  posts: 'posts',
  usesItems: 'uses-items',
  media: 'media',
  siteSettings: 'site-settings',
  pageCopy: 'page-copy',
  redirects: 'redirects',
} as const;

export type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];
