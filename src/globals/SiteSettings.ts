import type { GlobalConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { NAV_LINKS_MAX } from '@/lib/limits';
import { LIMITS, urlField } from '@/lib/payload/fields';
import { revalidateGlobalChange } from '@/lib/payload/revalidate';

const isTimeZone = (value: string | null | undefined) => {
  if (!value) return true;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return 'Enter an IANA time zone, for example Asia/Jakarta.';
  }
};

// The owner's identity, profiles, navigation and site-wide SEO defaults. Maps to
// `SiteSettings` in src/lib/content/types.ts (`person.name` is firstName + lastName).
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { description: 'Identity, contact links, navigation and site-wide SEO defaults.' },
  access: { read: isPublic, update: isLoggedIn },
  versions: { max: 20 },
  hooks: {
    afterChange: [revalidateGlobalChange({ tags: [CONTENT_TAGS.siteSettings], layout: true })],
  },
  fields: [
    {
      name: 'person',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'firstName', type: 'text', required: true, maxLength: LIMITS.label },
            { name: 'lastName', type: 'text', required: true, maxLength: LIMITS.name },
          ],
        },
        { name: 'role', type: 'text', required: true, maxLength: LIMITS.name },
        { name: 'avatar', type: 'upload', relationTo: 'media', required: true },
        {
          name: 'bio',
          type: 'textarea',
          maxLength: 300,
          admin: { description: 'A short bio, shown in the author box at the end of each post.' },
        },
        {
          name: 'location',
          type: 'text',
          required: true,
          maxLength: LIMITS.label,
          validate: isTimeZone,
          admin: {
            description:
              'IANA time zone, for example Asia/Jakarta. Drives the local time in the footer.',
          },
        },
        {
          name: 'languages',
          type: 'text',
          hasMany: true,
          maxRows: 6,
          admin: { description: 'Languages you speak. Leave empty to hide them.' },
        },
      ],
    },
    {
      name: 'contactLinks',
      type: 'array',
      maxRows: 12,
      labels: { singular: 'Contact link', plural: 'Contact links' },
      admin: { initCollapsed: true },
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: LIMITS.contactLabel },
        {
          name: 'icon',
          type: 'text',
          required: true,
          maxLength: LIMITS.label,
          admin: { description: 'Icon key, for example github, linkedin, x or personal-email.' },
        },
        urlField({ name: 'url', label: 'URL', required: true, allowMailto: true }),
      ],
    },
    {
      name: 'navigation',
      type: 'array',
      maxRows: NAV_LINKS_MAX,
      labels: { singular: 'Navigation link', plural: 'Navigation links' },
      admin: {
        initCollapsed: true,
        description:
          'Up to 6 links. The Uses link is added automatically before Contact, but only when the Uses page has items and fewer than 6 links are set.',
      },
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: LIMITS.navLabel },
        {
          name: 'href',
          type: 'text',
          required: true,
          maxLength: LIMITS.url,
          validate: (value: string | null | undefined) =>
            !value ||
            /^\/(?!\/)[a-z0-9\-/]*$/.test(value) ||
            'Enter a path starting with /, for example /about.',
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'Site-wide SEO',
      fields: [
        { name: 'title', type: 'text', required: true, maxLength: 70 },
        { name: 'description', type: 'textarea', required: true, maxLength: 200 },
      ],
    },
  ],
};
