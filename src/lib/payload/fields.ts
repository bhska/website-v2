import type { NumberField, TextField } from 'payload';

// Length limits that keep content from breaking layouts. Shared so every collection agrees.
export const LIMITS = {
  title: 120,
  label: 60,
  name: 120,
  summary: 300,
  description: 500,
  url: 500,
} as const;

const HTTP_URL = /^https?:\/\/\S+$/i;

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
    if (HTTP_URL.test(value)) return true;
    if (allowMailto && /^mailto:\S+@\S+$/i.test(value)) return true;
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
