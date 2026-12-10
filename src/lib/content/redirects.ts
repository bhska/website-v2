import 'server-only';
import { unstable_cache } from 'next/cache';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { CONTENT_TAGS } from './tags';

// Redirects created in the admin (the `redirects` collection of @payloadcms/plugin-redirects).
//
// They are looked up only when a URL would otherwise be a 404: the catch-all page for URLs that
// match no route, and the post page for an unknown slug. Visitors to real pages never pay for
// it. The whole list is one cached read under the `redirects` tag, so a lookup is an in-memory
// map access, and saving a redirect in the admin invalidates it.

const normalise = (path: string) => {
  const [pathname = ''] = path.split(/[?#]/);
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
};

const readRedirects = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: 'redirects',
      limit: 0,
      pagination: false,
      depth: 1,
      overrideAccess: true,
    });

    const map: Record<string, string> = {};
    for (const doc of docs) {
      const target = (() => {
        if (doc.to?.type === 'custom') return doc.to.url ?? undefined;
        const reference = doc.to?.reference;
        const value = reference?.value;
        if (!reference || !value || typeof value !== 'object') return undefined;
        // Posts live at /blog/<slug>. Works have no page of their own yet, only the list.
        return reference.relationTo === 'posts' ? `/blog/${value.slug}` : '/work';
      })();
      if (target) map[normalise(doc.from)] = target;
    }
    return map;
  },
  ['content', 'redirects'],
  { tags: [CONTENT_TAGS.redirects] },
);

/** Where `path` should redirect to, if an admin redirect exists for it. */
export const findRedirect = async (path: string): Promise<string | undefined> =>
  (await readRedirects())[normalise(path)];

/** Redirects (308) when a redirect exists for `path`, otherwise renders the 404 page. */
export const redirectOrNotFound = async (path: string): Promise<never> => {
  const target = await findRedirect(path);
  if (target) permanentRedirect(target);
  notFound();
};
