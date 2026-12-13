import 'server-only';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import config from '@payload-config';
import type {
  Award as AwardDoc,
  Certificate as CertificateDoc,
  Experience as ExperienceDoc,
  GalleryItem as GalleryItemDoc,
  Post as PostDoc,
  UsesItem as UsesItemDoc,
  Work as WorkDoc,
} from '@/payload-types';
import { toMediaRef, toRichTextDocument } from './lexical';
import type { ContentSource } from './source';
import { CONTENT_TAGS, type ContentTag } from './tags';
import type {
  Award,
  Certificate,
  Experience,
  GalleryItem,
  MediaRef,
  PageCopy,
  PageKey,
  Post,
  PostSummary,
  SiteSettings,
  UsesItem,
  Work,
} from './types';

// The content source backed by Payload. Two flavours share the same mapping code:
//
//   published  what visitors see. Every read goes through `unstable_cache` under the tags in
//              ./tags.ts, which the Payload revalidation hooks (src/lib/payload/revalidate.ts)
//              invalidate, so pages stay static and a database read only happens after an edit.
//   draft      what the owner sees in Live Preview (Next.js draft mode). Never cached, and
//              reads the latest draft of posts and works.
//
// `cacheComponents` and `'use cache'` were tried and rejected: enabling it breaks the existing
// routes (the Spotify handlers' `revalidate` export is refused outright, and the pages' clocks
// and client hooks would each need a Suspense boundary).

const DEPTH = 1; // Media documents are populated, relations of relations are not.

const SITE_SETTINGS = 'site-settings' as const;
const PAGE_COPY = 'page-copy' as const;

// --- Mapping ---------------------------------------------------------------------------------

const requireMedia = (value: unknown, owner: string): MediaRef => {
  const media = toMediaRef(value);
  if (!media) throw new Error(`${owner} has no populated image (is the Media record missing?)`);
  return media;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Months are stored at noon UTC, so UTC getters never slip a day.
const formatMonth = (iso: string) => {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

const toWork = (doc: WorkDoc, unpublished = false): Work => ({
  slug: doc.slug,
  title: doc.title,
  description: doc.description,
  client: doc.client,
  category: doc.category,
  year: doc.year,
  participation: doc.participation || undefined,
  techStack: doc.techStack ?? [],
  images: (doc.images ?? []).flatMap((image) => {
    const media = toMediaRef(image);
    return media ? [media] : [];
  }),
  url: doc.url || undefined,
  highlighted: doc.highlighted === true,
  ...(unpublished && { draft: true }),
});

const toExperience = (doc: ExperienceDoc, index: number): Experience => ({
  slug: doc.slug,
  organization: doc.organization,
  role: doc.role,
  period:
    doc.periodLabel ||
    `${formatMonth(doc.startDate)} - ${doc.endDate ? formatMonth(doc.endDate) : 'Present'}`,
  status: doc.status ?? [],
  description: toRichTextDocument(doc.description as never),
  logo: requireMedia(doc.logo, `Experience "${doc.organization}"`),
  url: doc.url || undefined,
  // The logo column alternates sides down the list, starting on the left.
  layout: index % 2 === 0 ? 'reverse' : 'normal',
});

const toAward = (doc: AwardDoc): Award => ({
  slug: doc.slug,
  title: doc.title,
  organization: doc.organization,
  year: doc.year,
  description: doc.description,
});

const toCertificate = (doc: CertificateDoc): Certificate => ({
  slug: doc.slug,
  title: doc.title,
  year: doc.year,
  image: requireMedia(doc.image, `Certificate "${doc.title}"`),
  credentialId: doc.credentialId || undefined,
  credentialUrl: doc.credentialUrl || undefined,
});

const toGalleryItem = (doc: GalleryItemDoc): GalleryItem => ({
  slug: doc.slug,
  label: doc.title,
  caption: doc.caption || undefined,
  image: requireMedia(doc.image, `Gallery item "${doc.title}"`),
});

const toUsesItem = (doc: UsesItemDoc): UsesItem => ({
  slug: doc.slug,
  name: doc.name,
  category: doc.category,
  description: doc.description || undefined,
  url: doc.url || undefined,
  image: toMediaRef(doc.image),
});

const toPostSummary = (doc: PostDoc, unpublished = false): PostSummary => ({
  slug: doc.slug,
  title: doc.title,
  // Stored at noon UTC, so the date part is the day that was picked. A draft can be saved
  // before the date is filled in.
  publishedAt: doc.publishedAt?.slice(0, 10) ?? '',
  summary: doc.summary,
  language: doc.language === 'id' ? 'id' : 'en',
  tags: doc.tags ?? [],
  image: toMediaRef(doc.image),
  ...(unpublished && { draft: true }),
});

const toPost = (doc: PostDoc, unpublished = false): Post => ({
  ...toPostSummary(doc, unpublished),
  body: { format: 'richtext', document: toRichTextDocument(doc.body as never) },
});

// --- Reads -----------------------------------------------------------------------------------

type Reader<Args extends unknown[], Result> = (...args: Args) => Promise<Result>;

const buildReaders = (draft: boolean) => {
  // Only posts and works have drafts. Published reads go through the collection's access rule
  // (visitors only get `_status: published`); draft reads see everything, as the owner does.
  const read = { depth: DEPTH, overrideAccess: draft } as const;

  const find = async <T>(
    collection:
      | 'works'
      | 'experiences'
      | 'awards'
      | 'certificates'
      | 'gallery-items'
      | 'uses-items'
      | 'posts',
    options: { sort: string; where?: Record<string, unknown>; limit?: number },
  ): Promise<T[]> => {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection,
      ...read,
      draft: draft && (collection === 'works' || collection === 'posts'),
      pagination: false,
      limit: options.limit ?? 0,
      sort: options.sort,
      ...(options.where ? { where: options.where as never } : {}),
    });
    return result.docs as T[];
  };

  // Draft reads return the latest version of every entry, published or not. The ids of the
  // entries that have a published version let the pages mark the others as drafts. A draft
  // saved on top of a published entry leaves the published row in place, so it counts as
  // published. Published reads only ever see published entries: no lookup, nothing marked.
  const findPublishedIds = async (
    collection: 'works' | 'posts',
  ): Promise<Set<WorkDoc['id'] | PostDoc['id']> | null> => {
    if (!draft) return null;
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection,
      depth: 0,
      overrideAccess: true,
      draft: false,
      pagination: false,
      limit: 0,
      where: { _status: { equals: 'published' } },
      select: { slug: true },
    });
    return new Set(result.docs.map((doc) => doc.id));
  };

  const isUnpublished = (
    published: Set<WorkDoc['id'] | PostDoc['id']> | null,
    doc: { id: WorkDoc['id'] | PostDoc['id'] },
  ) => published !== null && !published.has(doc.id);

  return {
    async siteSettings(): Promise<SiteSettings> {
      const payload = await getPayload({ config });
      const doc = await payload.findGlobal({ slug: SITE_SETTINGS, depth: DEPTH });
      const { person } = doc;
      return {
        person: {
          firstName: person.firstName,
          lastName: person.lastName,
          name: `${person.firstName} ${person.lastName}`,
          role: person.role,
          avatar: requireMedia(person.avatar, 'Site Settings avatar'),
          bio: person.bio?.trim() || undefined,
          location: person.location,
          languages: person.languages ?? [],
        },
        contactLinks: (doc.contactLinks ?? []).map(({ name, icon, url }) => ({ name, icon, url })),
        navigation: (doc.navigation ?? []).map(({ href, label }) => ({ href, label })),
        seo: { title: doc.seo.title, description: doc.seo.description },
      };
    },

    async pageCopy(page: PageKey): Promise<PageCopy> {
      const payload = await getPayload({ config });
      const doc = await payload.findGlobal({ slug: PAGE_COPY, depth: 0 });
      const { heroTitle, heroDescription, seoTitle, seoDescription } = doc[page];
      return { heroTitle, heroDescription, seoTitle, seoDescription };
    },

    async works(): Promise<Work[]> {
      const [docs, published] = await Promise.all([
        find<WorkDoc>('works', { sort: 'order' }),
        findPublishedIds('works'),
      ]);
      return docs.map((doc) => toWork(doc, isUnpublished(published, doc)));
    },

    async experiences(): Promise<Experience[]> {
      return (await find<ExperienceDoc>('experiences', { sort: '-startDate' })).map(toExperience);
    },

    async awards(): Promise<Award[]> {
      return (await find<AwardDoc>('awards', { sort: 'order' })).map(toAward);
    },

    async certificates(): Promise<Certificate[]> {
      return (await find<CertificateDoc>('certificates', { sort: 'order' })).map(toCertificate);
    },

    async galleryItems(): Promise<GalleryItem[]> {
      return (await find<GalleryItemDoc>('gallery-items', { sort: 'order' })).map(toGalleryItem);
    },

    async usesItems(): Promise<UsesItem[]> {
      return (await find<UsesItemDoc>('uses-items', { sort: 'order' })).map(toUsesItem);
    },

    async posts(): Promise<PostSummary[]> {
      const [docs, published] = await Promise.all([
        find<PostDoc>('posts', { sort: '-publishedAt' }),
        findPublishedIds('posts'),
      ]);
      return docs.map((doc) => toPostSummary(doc, isUnpublished(published, doc)));
    },

    async post(slug: string): Promise<Post | null> {
      const [[doc], published] = await Promise.all([
        find<PostDoc>('posts', {
          sort: '-publishedAt',
          where: { slug: { equals: slug } },
          limit: 1,
        }),
        findPublishedIds('posts'),
      ]);
      return doc ? toPost(doc, isUnpublished(published, doc)) : null;
    },
  };
};

// `unstable_cache` entries persist across deployments, and a script that writes content with
// revalidation off (the seed and migration scripts have no Next.js request to revalidate in)
// would otherwise stay invisible behind an old entry. Putting the deployment id in the key gives
// every deployment a fresh cache, filled when it is built. Edits in the admin still invalidate
// by tag as before.
const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? 'local';

// Wraps a reader in the data cache. The Media tag is on every entry because every entry embeds
// image URLs and alt text.
const cached = <Args extends unknown[], Result>(
  name: string,
  tag: ContentTag,
  reader: Reader<Args, Result>,
): Reader<Args, Result> =>
  unstable_cache(reader, ['content', name, DEPLOYMENT], { tags: [tag, CONTENT_TAGS.media] });

const published = buildReaders(false);

export const payloadSource: ContentSource = {
  getSiteSettings: cached('site-settings', CONTENT_TAGS.siteSettings, published.siteSettings),
  getPageCopy: cached('page-copy', CONTENT_TAGS.pageCopy, published.pageCopy),
  listWorks: (() => {
    const all = cached('works', CONTENT_TAGS.works, published.works);
    return async ({ highlighted }: { highlighted?: boolean } = {}) => {
      const works = await all();
      return highlighted === undefined
        ? works
        : works.filter((work) => work.highlighted === highlighted);
    };
  })(),
  listExperiences: cached('experiences', CONTENT_TAGS.experiences, published.experiences),
  listAwards: cached('awards', CONTENT_TAGS.awards, published.awards),
  listCertificates: cached('certificates', CONTENT_TAGS.certificates, published.certificates),
  listGalleryItems: cached('gallery-items', CONTENT_TAGS.galleryItems, published.galleryItems),
  listUsesItems: cached('uses-items', CONTENT_TAGS.usesItems, published.usesItems),
  listPosts: cached('posts', CONTENT_TAGS.posts, published.posts),
  getPost: cached('post', CONTENT_TAGS.posts, published.post),
};

// Live Preview: the same mapping, read fresh, including drafts.
const draftReaders = buildReaders(true);

export const payloadDraftSource: ContentSource = {
  getSiteSettings: draftReaders.siteSettings,
  getPageCopy: draftReaders.pageCopy,
  listWorks: async ({ highlighted } = {}) => {
    const works = await draftReaders.works();
    return highlighted === undefined
      ? works
      : works.filter((work) => work.highlighted === highlighted);
  },
  listExperiences: draftReaders.experiences,
  listAwards: draftReaders.awards,
  listCertificates: draftReaders.certificates,
  listGalleryItems: draftReaders.galleryItems,
  listUsesItems: draftReaders.usesItems,
  listPosts: draftReaders.posts,
  getPost: draftReaders.post,
};
