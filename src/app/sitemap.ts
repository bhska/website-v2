import type { MetadataRoute } from 'next';
import { listPublishedPosts, listPublishedWorks, listUsesItems } from '@/lib/content';
import { collectTags } from '@/lib/post-tags';
import { routes as routesConfig, siteURL } from '@/resources';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const buildDate = new Date().toISOString().split('T')[0];

  // Published posts and works only, even in draft mode (the owner's browser after Live Preview).
  const [allPosts, works, usesItems] = await Promise.all([
    listPublishedPosts(),
    listPublishedWorks(),
    listUsesItems(),
  ]);

  const routes = Object.keys(routesConfig)
    .filter((route) => routesConfig[route])
    .map((route) => ({
      url: route === '/' ? siteURL : `${siteURL}${route}`,
      lastModified: buildDate,
    }));

  // The Uses page is listed only once it has items (until then it is noindex).
  const uses = usesItems.length > 0 ? [{ url: `${siteURL}/uses`, lastModified: buildDate }] : [];

  const workPages = works.map((work) => ({
    url: `${siteURL}/work/${work.slug}`,
    lastModified: buildDate,
  }));

  // Oldest first, so the entry order does not depend on how the source sorts posts.
  const posts = allPosts
    .toSorted((a, b) => a.publishedAt.localeCompare(b.publishedAt))
    .map((post) => ({
      url: `${siteURL}/blog/${post.slug}`,
      lastModified: post.publishedAt,
    }));

  // A tag page changes when its newest post does. Posts arrive newest first.
  const tags = collectTags(allPosts)
    .toSorted((a, b) => a.slug.localeCompare(b.slug))
    .map((tag) => ({
      url: `${siteURL}/blog/tags/${tag.slug}`,
      lastModified: tag.posts[0]?.publishedAt || buildDate,
    }));

  return [...routes, ...uses, ...workPages, ...posts, ...tags];
}
