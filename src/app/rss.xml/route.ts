import { getPageCopy, getSiteSettings, listPublishedPosts } from '@/lib/content';
import { absoluteUrl } from '@/lib/seo';

// Static like the pages: the content reads below are cached under the `posts`, `site-settings`
// and `page-copy` tags, so saving a post in the admin regenerates the feed (Posts.ts also lists
// `/rss.xml` among the paths it revalidates).
export const dynamic = 'force-static';

const isXmlChar = (code: number) =>
  code === 0x9 ||
  code === 0xa ||
  code === 0xd ||
  (code >= 0x20 && code <= 0xd7ff) ||
  (code >= 0xe000 && code <= 0xfffd) ||
  (code >= 0x10000 && code <= 0x10ffff);

// Characters XML 1.0 forbids (most control characters, lone surrogates) would make the whole
// feed unreadable, so they are dropped before the five special ones are escaped.
const escapeXml = (text: string) =>
  Array.from(text)
    .filter((char) => isXmlChar(char.codePointAt(0) ?? 0))
    .join('')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// 'YYYY-MM-DD' is a calendar day, so it is published at midnight UTC.
const toRfc822 = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`).toUTCString();

export async function GET() {
  const [posts, copy, { person }] = await Promise.all([
    // Published only, even in draft mode (the owner's browser after Live Preview): a feed
    // reader would keep a draft, or an unpublished edit of a published post.
    listPublishedPosts(),
    getPageCopy('blog'),
    getSiteSettings(),
  ]);

  // Published posts always have a date; skip one without, in case.
  const dated = posts.filter((post) => post.publishedAt);

  const items = dated.map((post) => {
    const link = absoluteUrl(`/blog/${post.slug}`);
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${toRfc822(post.publishedAt)}</pubDate>`,
      `      <description>${escapeXml(post.summary)}</description>`,
      ...post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
      `      <dc:creator>${escapeXml(person.name)}</dc:creator>`,
      '    </item>',
    ].join('\n');
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${escapeXml(`${person.name} · Blog`)}</title>`,
    `    <link>${absoluteUrl('/blog')}</link>`,
    `    <description>${escapeXml(copy.seoDescription || copy.heroDescription)}</description>`,
    '    <language>en</language>',
    // When the feed was generated, which is after every edit that regenerates it.
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
