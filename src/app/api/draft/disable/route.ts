import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { getPublishedPost, listPublishedPosts, listPublishedWorks } from '@/lib/content';
import { safeRedirectPath } from '@/lib/payload/preview';
import { collectTags } from '@/lib/post-tags';

// A malformed escape in a hand-made URL would throw; such a segment matches no entry anyway.
const decodeSegment = (segment: string) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

// With draft mode off, a post, work or tag page that only exists in a draft is a 404. Send the
// owner to its list instead. Every other path is returned as it is.
const publicPath = async (target: string): Promise<string> => {
  const { pathname } = new URL(target, 'http://localhost');

  const tag = pathname.match(/^\/blog\/tags\/([^/]+)\/?$/)?.[1];
  if (tag) {
    const tags = collectTags(await listPublishedPosts());
    const slug = decodeSegment(tag);
    return tags.some((entry) => entry.slug === slug) ? target : '/blog';
  }

  const post = pathname.match(/^\/blog\/([^/]+)\/?$/)?.[1];
  if (post) return (await getPublishedPost(decodeSegment(post))) ? target : '/blog';

  const work = pathname.match(/^\/work\/([^/]+)\/?$/)?.[1];
  if (work) {
    const slug = decodeSegment(work);
    return (await listPublishedWorks()).some((entry) => entry.slug === slug) ? target : '/work';
  }

  return target;
};

// Leaves draft mode and goes back to a public page (default: home): the page the owner was on,
// or its list when that page is not published.
export const GET = async (request: NextRequest) => {
  (await draftMode()).disable();
  const target = safeRedirectPath(request.nextUrl.searchParams.get('path')) ?? '/';
  // Leaving preview must always work: if the lookup fails, fall back to the home page.
  const destination = await publicPath(target).catch((error: unknown) => {
    console.error('Exit preview: could not check %s', target, error);
    return '/';
  });
  redirect(destination);
};
