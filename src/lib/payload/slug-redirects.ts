import type { CollectionAfterChangeHook } from 'payload';

type Options = {
  collection: 'posts' | 'works';
  // Public path the slug sits under, without a trailing slash: '/blog' for '/blog/<slug>'.
  basePath: string;
};

/**
 * When a published Post or Work gets a new slug, its old URL redirects to the new one (see the
 * Slug entry in CONTEXT.md). The redirect is an entry in the `redirects` collection, so the
 * owner can see and edit it, and src/lib/content/redirects.ts serves it.
 *
 * The slug that was live before is the newest published version with a different slug. Looking
 * at `previousDoc` would miss the usual case: the slug is edited in a draft (autosave stores
 * it), and `previousDoc` is then that draft, already carrying the new slug when it is published.
 *
 * Kept free of chains and loops:
 *  - redirects that pointed to the old path now point to the new one, so a visitor is never
 *    sent through two hops;
 *  - a redirect from the new path is removed (renaming a slug back, or onto an old redirect),
 *    since the page is live there again and a redirect would only be a loop;
 *  - an old slug that another entry has taken since gets no redirect.
 */
export const redirectOnSlugChange =
  ({ collection, basePath }: Options): CollectionAfterChangeHook =>
  async ({ doc, operation, req }) => {
    if (operation !== 'update' || doc._status !== 'published' || !doc.slug) return doc;

    const { payload } = req;
    const access = { req, overrideAccess: true } as const;

    const { docs: versions } = await payload.findVersions({
      collection,
      where: {
        and: [{ parent: { equals: doc.id } }, { 'version._status': { equals: 'published' } }],
      },
      sort: '-updatedAt',
      limit: 20,
      depth: 0,
      pagination: false,
      ...access,
    });
    const previousSlug = versions
      .map((version) => version.version?.slug as string | undefined)
      .find((slug) => slug && slug !== doc.slug);
    if (!previousSlug) return doc;

    const { totalDocs: takenBy } = await payload.count({
      collection,
      where: { slug: { equals: previousSlug } },
      ...access,
    });
    if (takenBy > 0) return doc;

    const oldPath = `${basePath}/${previousSlug}`;
    const newPath = `${basePath}/${doc.slug}`;
    const to = { type: 'custom', url: newPath, reference: null } as const;

    await payload.delete({
      collection: 'redirects',
      where: { from: { equals: newPath } },
      ...access,
    });

    await payload.update({
      collection: 'redirects',
      where: { 'to.url': { equals: oldPath } },
      data: { to },
      ...access,
    });

    const { docs: existing } = await payload.find({
      collection: 'redirects',
      where: { from: { equals: oldPath } },
      limit: 1,
      depth: 0,
      pagination: false,
      ...access,
    });
    const [current] = existing;
    if (current) {
      await payload.update({ collection: 'redirects', id: current.id, data: { to }, ...access });
    } else {
      await payload.create({
        collection: 'redirects',
        data: { from: oldPath, to },
        ...access,
      });
    }

    return doc;
  };
