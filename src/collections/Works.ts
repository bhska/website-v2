import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, publishedOrLoggedIn } from '@/lib/payload/access';
import { LIMITS, yearField, orderField, urlField } from '@/lib/payload/fields';
import { livePreviewBreakpoints, previewURL } from '@/lib/payload/preview';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { redirectOnSlugChange } from '@/lib/payload/slug-redirects';
import { slugField } from '@/lib/payload/slug';

// Shown in the work list, on its own page and, when highlighted, on the home page.
const invalidate = {
  tags: [CONTENT_TAGS.works],
  paths: (doc: Record<string, any>) => [
    '/work',
    '/',
    '/sitemap.xml',
    ...(doc.slug ? [`/work/${doc.slug}`] : []),
  ],
};

export const Works: CollectionConfig = {
  slug: 'works',
  labels: { singular: 'Work', plural: 'Works' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'year', 'highlighted', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data }) =>
        previewURL(
          data?.slug
            ? `/work/${data.slug}`
            : data?.title
              ? `/work?project=${encodeURIComponent(data.title)}`
              : '/work',
        ),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  hooks: {
    afterChange: [
      redirectOnSlugChange({ collection: 'works', basePath: '/work' }),
      revalidateCollectionChange(invalidate),
    ],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: LIMITS.title },
    { name: 'description', type: 'textarea', required: true, maxLength: LIMITS.description },
    { name: 'client', type: 'text', required: true, maxLength: LIMITS.name },
    {
      name: 'category',
      type: 'text',
      required: true,
      maxLength: LIMITS.label,
      admin: { description: 'For example Web, Mobile, UI/UX or Drone.' },
    },
    yearField(),
    {
      name: 'participation',
      type: 'text',
      maxLength: LIMITS.name,
      admin: { description: 'Your role, for example Full-Stack Developer.' },
    },
    {
      name: 'techStack',
      type: 'text',
      hasMany: true,
      maxRows: 8,
      maxLength: LIMITS.tech,
      admin: { description: 'One entry per technology, up to 8, each up to 32 characters.' },
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 8,
      admin: { description: 'Screenshots, in display order, up to 8.' },
    },
    urlField({ name: 'url', label: 'URL' }),
    {
      name: 'highlighted',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Show on the home page.' },
    },
    orderField(),
    slugField({ collection: 'works', from: 'title' }),
  ],
};
