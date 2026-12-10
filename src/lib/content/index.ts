import 'server-only';
import { cache } from 'react';
import { localSource } from './local';
import type { ContentSource } from './source';
import type { PageKey } from './types';

// The only module pages, layouts, the sitemap and metadata read content through.
// Server-only: client components receive content as props and may only
// `import type` from '@/lib/content/types'.
//
// Phase 3: pick the Payload adapter here, and wrap these calls in `use cache` with
// `cacheTag(CONTENT_TAGS.works)` etc. (./tags.ts) (needs `cacheComponents` in next.config) so edits revalidate by tag.
const source: ContentSource = localSource;

// `cache` dedupes calls within one request. Arguments must be primitives to be matched.
export const getSiteSettings = cache(() => source.getSiteSettings());
export const getPageCopy = cache((page: PageKey) => source.getPageCopy(page));
export const listExperiences = cache(() => source.listExperiences());
export const listAwards = cache(() => source.listAwards());
export const listCertificates = cache(() => source.listCertificates());
export const listGalleryItems = cache(() => source.listGalleryItems());
export const listPosts = cache(() => source.listPosts());
export const getPost = cache((slug: string) => source.getPost(slug));

// One cached read of the whole collection; the highlighted subset is filtered from it,
// so a page that shows both lists reads works once.
const listAllWorks = cache(() => source.listWorks());
export const listWorks = async ({ highlighted }: { highlighted?: boolean } = {}) => {
  const works = await listAllWorks();
  return highlighted === undefined
    ? works
    : works.filter((work) => work.highlighted === highlighted);
};
