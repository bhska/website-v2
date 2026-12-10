// Single source for remote image hosts: next.config.ts builds images.remotePatterns
// from it, and /api/proxy-image only proxies these hosts. A leading `*.` matches
// exactly one subdomain level, as in remotePatterns.
export const REMOTE_IMAGE_HOSTS = [
  'bucket.bhsk.dev',
  'pub-04a7d9d106494ffdb1f0a353e63a9891.r2.dev',
  // Spotify CDN
  '*.scdn.co',
  '*.spotifycdn.com',
] as const;

// Public origin of the R2 bucket. CMS uploads (src/payload.config.ts) are served from here.
export const MEDIA_BASE_URL = 'https://bucket.bhsk.dev';

export const isRemoteImageHost = (hostname: string) =>
  REMOTE_IMAGE_HOSTS.some((pattern) => {
    if (!pattern.startsWith('*.')) return hostname === pattern;
    const [subdomain, ...parent] = hostname.split('.');
    return Boolean(subdomain) && parent.join('.') === pattern.slice(2);
  });
