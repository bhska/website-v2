import { timingSafeEqual } from 'node:crypto';

// True only for `Authorization: Bearer <CRON_SECRET>` with a non-empty secret, which is what
// Vercel Cron sends. Fails closed: an unset or empty secret matches nothing, so a header like
// `Bearer undefined` or `Bearer ` can never pass.
export const isCronRequest = (headers: Headers, secret: string | undefined): boolean => {
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(headers.get('authorization') ?? '');
  return received.length === expected.length && timingSafeEqual(received, expected);
};
