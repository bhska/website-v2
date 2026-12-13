import type { Metadata } from 'next';
import { SITE_TITLE_SUFFIX } from '@/lib/seo';
import SiteLayout, { generateMetadata as generateSiteMetadata } from './(site)/layout';
import NotFound from './(site)/not-found';

// With two root layouts (the site and Payload's admin) Next.js has no single layout to render
// a 404 in, so it renders this file instead, for URLs that match nothing and for `notFound()`
// calls inside a page (measured: without it `/blog/<unknown>` rendered a blank error shell
// with no layout). It wraps the site's own not-found page in the site's root layout, so a 404 looks
// exactly like the rest of the site.
//
// The site's metadata with its own title: without one the tab only showed the owner's name.
// There is no parent layout here to apply the title template, so the title is absolute.
export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await generateSiteMetadata()),
  title: { absolute: `Page not found · ${SITE_TITLE_SUFFIX}` },
});

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
