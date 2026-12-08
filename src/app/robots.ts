import type { MetadataRoute } from 'next';
import { siteURL } from '@/resources';

export default function robots(): MetadataRoute.Robots {
  return {
    // /api/og serves the Open Graph images, so crawlers must be able to fetch it.
    rules: { userAgent: '*', allow: ['/', '/api/og'], disallow: '/api/' },
    sitemap: `${siteURL}/sitemap.xml`,
  };
}
