import { redirectOrNotFound } from '@/lib/content/redirects';
import { NOT_FOUND_METADATA } from '@/lib/seo';

// Catches every URL that no other route matches, so a redirect created in the admin works for
// any old URL. Without a matching redirect it is the site's usual 404. Rendered per request
// (the lookup itself is cached, see src/lib/content/redirects.ts), so unknown URLs from
// crawlers do not pile up as cached pages.
export const dynamic = 'force-dynamic';

// Shown when no redirect matches; a matching one redirects before the page renders.
export const metadata = NOT_FOUND_METADATA;

export default async function CatchAll({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return redirectOrNotFound(`/${path.join('/')}`);
}
