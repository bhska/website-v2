import type { MetadataRoute } from 'next';
import { routes as routesConfig, siteURL } from '@/resources';
import { getPosts } from '@/lib/utils';

export default function sitemap(): MetadataRoute.Sitemap {
  const buildDate = new Date().toISOString().split('T')[0];

  const routes = Object.keys(routesConfig)
    .filter((route) => routesConfig[route])
    .map((route) => ({
      url: route === '/' ? siteURL : `${siteURL}${route}`,
      lastModified: buildDate,
    }));

  const posts = getPosts(['src', 'app', 'blog', 'posts']).map((post) => ({
    url: `${siteURL}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }));

  return [...routes, ...posts];
}
