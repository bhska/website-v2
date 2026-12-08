import type { MetadataRoute } from 'next';
import { listPosts } from '@/lib/content';
import { routes as routesConfig, siteURL } from '@/resources';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const buildDate = new Date().toISOString().split('T')[0];

  const routes = Object.keys(routesConfig)
    .filter((route) => routesConfig[route])
    .map((route) => ({
      url: route === '/' ? siteURL : `${siteURL}${route}`,
      lastModified: buildDate,
    }));

  // Oldest first, so the entry order does not depend on how the source sorts posts.
  const posts = (await listPosts())
    .toSorted((a, b) => a.publishedAt.localeCompare(b.publishedAt))
    .map((post) => ({
      url: `${siteURL}/blog/${post.slug}`,
      lastModified: post.publishedAt,
    }));

  return [...routes, ...posts];
}
