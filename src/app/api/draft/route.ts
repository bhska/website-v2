import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import type { NextRequest } from 'next/server';
import config from '@payload-config';
import { safeRedirectPath } from '@/lib/payload/preview';

// Payload's Live Preview iframe opens this URL (src/lib/payload/preview.ts). It switches on
// Next.js draft mode, which makes the public pages read unpublished drafts and skip the cache
// (src/lib/content/index.ts), then sends the iframe to the page being previewed.
//
// Only a signed-in owner may do that: the iframe is same-origin with the admin, so it carries
// the admin session cookie.
export const GET = async (request: NextRequest) => {
  const path = safeRedirectPath(request.nextUrl.searchParams.get('path'));
  if (!path) return new Response('Invalid path', { status: 400 });

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (!user) return new Response('You are not allowed to preview this page', { status: 403 });

  (await draftMode()).enable();
  redirect(path);
};
