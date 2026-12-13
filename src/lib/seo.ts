import type { Metadata } from 'next';
import { getPageCopy } from '@/lib/content';
import type { PageKey } from '@/lib/content/types';
import { siteURL } from '@/resources';

export const SITE_TITLE_SUFFIX = 'Bhaska';

// Metadata for a URL that ends in a 404 (a page calling `notFound()`). The not-found files carry
// the same title, but after hydration the browser shows the failing page's own metadata, so the
// page has to name it too or the tab falls back to the site default.
export const NOT_FOUND_METADATA = { title: 'Page not found' } as const;

// JSON-LD node id of the site owner, referenced by posts as their author.
export const PERSON_ID = `${siteURL}/#person`;

export const absoluteUrl = (path = '/') => new URL(path, siteURL).toString();

const MAX_DESCRIPTION_LENGTH = 160;

// Meta descriptions over ~160 characters get cut off in search results.
export const truncateDescription = (text: string) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= MAX_DESCRIPTION_LENGTH) return clean;

  const cut = clean.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:\s]+$/, '')}…`;
};

// The RSS feed, advertised on every page as <link rel="alternate">. A page that sets `alternates`
// (for its canonical URL) replaces the layout's, so pages spread this in too.
export const FEED_ALTERNATES = { 'application/rss+xml': '/rss.xml' } as const;

// Relative path, resolved against `metadataBase` by Next.
export const ogImagePath = (title?: string) =>
  title ? `/api/og?title=${encodeURIComponent(title)}` : '/api/og';

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  // Replaces the root title template. Used by the home page.
  absoluteTitle?: boolean;
};

/**
 * Per-page metadata: title, description, canonical, Open Graph and Twitter card.
 * Pages that set `openGraph` replace the layout's, so every field is repeated here.
 */
export const pageMetadata = ({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageMetadataInput): Metadata => {
  const fullTitle = absoluteTitle ? title : `${title} · ${SITE_TITLE_SUFFIX}`;
  const image = ogImagePath(absoluteTitle ? undefined : title);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, types: FEED_ALTERNATES },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: 'website',
      siteName: `${SITE_TITLE_SUFFIX}'s Portfolio`,
      locale: 'en_US',
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
};

/** `pageMetadata` with the title and description taken from the page's Page Copy. */
export const pageMetadataFor = async (
  page: PageKey,
  path: string,
  options: { absoluteTitle?: boolean } = {},
): Promise<Metadata> => {
  const copy = await getPageCopy(page);
  return pageMetadata({
    title: copy.seoTitle,
    description: copy.seoDescription,
    path,
    ...options,
  });
};
