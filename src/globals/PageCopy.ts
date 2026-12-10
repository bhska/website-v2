import type { Field, GlobalConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import type { PageKey } from '@/lib/content/types';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { revalidateGlobalChange } from '@/lib/payload/revalidate';

// One tab per fixed page. Tab names match `PageKey` in src/lib/content/types.ts, so
// `getPageCopy(page)` reads `pageCopy[page]` straight from this global.
const PAGES: ReadonlyArray<{ key: PageKey; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About' },
  { key: 'work', label: 'Work' },
  { key: 'experience', label: 'Experience' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'blog', label: 'Blog' },
  { key: 'contact', label: 'Contact' },
  { key: 'uses', label: 'Uses' },
];

const copyFields: Field[] = [
  { name: 'heroTitle', type: 'text', required: true, maxLength: 120 },
  { name: 'heroDescription', type: 'textarea', required: true, maxLength: 400 },
  { name: 'seoTitle', type: 'text', required: true, maxLength: 70 },
  { name: 'seoDescription', type: 'textarea', required: true, maxLength: 200 },
];

export const PageCopy: GlobalConfig = {
  slug: 'page-copy',
  label: 'Page Copy',
  admin: { description: 'Hero text and SEO fields of the fixed pages.' },
  access: { read: isPublic, update: isLoggedIn },
  versions: { max: 20 },
  hooks: {
    afterChange: [revalidateGlobalChange({ tags: [CONTENT_TAGS.pageCopy], layout: true })],
  },
  fields: [
    {
      type: 'tabs',
      tabs: PAGES.map(({ key, label }) => ({ name: key, label, fields: copyFields })),
    },
  ],
};
