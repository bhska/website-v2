import 'server-only';
import { cache } from 'react';
import { draftMode } from 'next/headers';
import { localSource } from './local';
import { payloadDraftSource, payloadSource } from './payload';
import type { ContentSource } from './source';
import type { PageKey } from './types';

// The only module pages, layouts, the sitemap and metadata read content through.
// Server-only: client components receive content as props and may only
// `import type` from '@/lib/content/types'.
//
// CONTENT_SOURCE=payload (the default) reads from Payload. Reads are cached under the tags in
// ./tags.ts, so the public pages stay static until an edit in the admin revalidates them.
// CONTENT_SOURCE=local reads the files in ./local-data and the MDX posts: a fallback for when
// the database is unreachable, and what the HTML parity check compares against.

const useLocal = process.env.CONTENT_SOURCE === 'local';

// Next.js draft mode is switched on by /api/draft for the owner (Live Preview) and shows
// unpublished drafts. `draftMode()` throws where there is no request, such as inside
// `generateStaticParams` at build time, and a build is never a preview.
const isDraftMode = async () => {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
};

const getSource = async (): Promise<ContentSource> => {
  if (useLocal) return localSource;
  return (await isDraftMode()) ? payloadDraftSource : payloadSource;
};

// `cache` dedupes calls within one request. Arguments must be primitives to be matched.
export const getSiteSettings = cache(async () => (await getSource()).getSiteSettings());
export const getPageCopy = cache(async (page: PageKey) => (await getSource()).getPageCopy(page));
export const listExperiences = cache(async () => (await getSource()).listExperiences());
export const listAwards = cache(async () => (await getSource()).listAwards());
export const listCertificates = cache(async () => (await getSource()).listCertificates());
export const listGalleryItems = cache(async () => (await getSource()).listGalleryItems());
export const listUsesItems = cache(async () => (await getSource()).listUsesItems());
export const listPosts = cache(async () => (await getSource()).listPosts());
export const getPost = cache(async (slug: string) => (await getSource()).getPost(slug));

// One read of the whole collection; the highlighted subset is filtered from it, so a page that
// shows both lists reads works once.
const listAllWorks = cache(async () => (await getSource()).listWorks());
export const listWorks = async ({ highlighted }: { highlighted?: boolean } = {}) => {
  const works = await listAllWorks();
  return highlighted === undefined
    ? works
    : works.filter((work) => work.highlighted === highlighted);
};

// Published content only, whatever the draft mode: for what must never carry a draft or an
// unpublished edit (the RSS feed, the sitemap, and where Exit preview may land). Only posts and
// works have drafts, so only they need it.
const publishedSource = (): ContentSource => (useLocal ? localSource : payloadSource);
export const listPublishedPosts = cache(async () => publishedSource().listPosts());
export const getPublishedPost = cache(async (slug: string) => publishedSource().getPost(slug));
export const listPublishedWorks = cache(async () => publishedSource().listWorks());

// Whether the current request is a Live Preview. The layout uses it to mount the refresh listener.
export const isPreview = async () => !useLocal && (await isDraftMode());
