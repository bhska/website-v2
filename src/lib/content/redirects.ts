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
        // Posts live at /blog/<slug>, works at /work/<slug>.
        return reference.relationTo === 'posts' ? `/blog/${value.slug}` : `/work/${value.slug}`;
      })();
      if (target) map[normalise(doc.from)] = target;
    }
    return map;
  },
  ['content', 'redirects'],
  // Targets hold post and work slugs, so renaming either must refresh them too.
  { tags: [CONTENT_TAGS.redirects, CONTENT_TAGS.posts, CONTENT_TAGS.works] },
);

/** Where `path` should redirect to, if an admin redirect exists for it. */
export const findRedirect = async (path: string): Promise<string | undefined> =>
  (await readRedirects())[normalise(path)];

/** Redirects (308) when a redirect exists for `path`, otherwise renders the 404 page. */
export const redirectOrNotFound = async (path: string): Promise<never> => {
  // CONTENT_SOURCE=local must work without the database, and a failed lookup is only a missed
  // redirect: the visitor still gets the 404 they would have had without one.
  const target =
    process.env.CONTENT_SOURCE === 'local'
      ? undefined
      : await findRedirect(path).catch((error: unknown) => {
          // Keep serving the 404, but leave a trace: a broken lookup turns every redirect off.
          console.error('Redirect lookup failed for %s', path, error);
          return undefined;
        });
  if (target) permanentRedirect(target);
  notFound();
};
