import { siteURL } from '@/resources';

/**
 * The public origin of this deployment, used by Payload for absolute URLs and the OAuth
 * redirect URIs. Production is the canonical site URL, previews use their own Vercel
 * hostname, and local runs use localhost. SERVER_URL overrides all of them.
 */
export const getServerURL = (): string => {
  const override = process.env.SERVER_URL;
  // Callers append paths, so keep only the origin (drops any path, query or fragment).
  if (override) return new URL(override).origin;
  if (process.env.VERCEL_ENV === 'production') return siteURL;
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return `http://localhost:${process.env.PORT ?? 3000}`;
};
