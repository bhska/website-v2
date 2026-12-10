import SiteLayout from './(site)/layout';
import NotFound from './(site)/not-found';

// With two root layouts (the site and Payload's admin) Next.js has no single layout to render
// a 404 in, so it renders this file instead, for URLs that match nothing and for `notFound()`
// calls inside a page (measured: without it `/blog/<unknown>` rendered a blank error shell
// with no layout). It wraps the site's own not-found page in the site's root layout, so a 404 looks
// exactly like the rest of the site.
export { generateMetadata } from './(site)/layout';

export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
