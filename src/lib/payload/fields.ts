import type { NumberField, TextField } from 'payload';
import { GALLERY_LABEL_MAX } from '@/lib/limits';

// Length limits that keep content from breaking layouts. Shared so every collection agrees.
export const LIMITS = {
  title: 120,
  label: 60,
  // The short label the home page 3D gallery draws on a canvas: kept short so it fits its plane.
  shortLabel: GALLERY_LABEL_MAX,
  // A navigation link label: six of them have to fit the header at the md breakpoint.
  navLabel: 12,
  contactLabel: 20,
  // One post tag. A post carries 1-3 (src/collections/Posts.ts).
  tag: 16,
  // One tech stack entry on a work.
  tech: 32,
  name: 120,
  summary: 300,
  // Post summaries run longer: the blog list and meta description show them in full.
  postSummary: 400,
  description: 500,
  url: 500,
} as const;

// http(s) with a host, parsed rather than pattern-matched so `https://?` or `https:///x` fail.
const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname !== '';
  } catch {
    return false;
  }
};

// One `@`, a non-empty local part and a domain with a dot, no spaces. Query parameters allowed.
const isMailto = (value: string) =>
  /^mailto:[^\s@/?#]+@[^\s@/?#.]+(\.[^\s@/?#.]+)+(\?\S*)?$/i.test(value);

type UrlFieldOptions = Pick<TextField, 'name' | 'label' | 'required' | 'admin'> & {
  // Also accept `mailto:` links, for contact links.
  allowMailto?: boolean;
};

// A text field holding an absolute http(s) URL, so a typo cannot become a broken link.
export const urlField = ({ allowMailto = false, ...field }: UrlFieldOptions): TextField => ({
  ...field,
  type: 'text',
  maxLength: LIMITS.url,
  validate: (value: string | null | undefined) => {
    if (!value) return true;
    if (isHttpUrl(value)) return true;
    if (allowMailto && isMailto(value)) return true;
    return allowMailto
      ? 'Enter an https:// URL or a mailto: link.'
      : 'Enter an absolute https:// URL.';
  },
});

// Manual display order for lists that are not sorted by a date. Lower numbers come first.
export const orderField = (): NumberField => ({
  name: 'order',
  type: 'number',
  defaultValue: 0,
  index: true,
  admin: { position: 'sidebar', description: 'Display order. Lower numbers come first.', step: 1 },
});

// A whole calendar year, in a range the site can display.
export const yearField = (): NumberField => ({
  name: 'year',
  type: 'number',
  required: true,
  min: 1990,
  max: 2100,
  index: true,
  validate: (value: number | null | undefined) =>
    value == null || Number.isInteger(value) || 'Enter a whole year, for example 2024.',
});
