import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, publishedOrLoggedIn } from '@/lib/payload/access';
import { postBodyEditor } from '@/lib/payload/editor';
import { LIMITS } from '@/lib/payload/fields';
import { livePreviewBreakpoints, previewURL } from '@/lib/payload/preview';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { redirectOnSlugChange } from '@/lib/payload/slug-redirects';
import { slugField } from '@/lib/payload/slug';
import { tagPath } from '@/lib/post-tags';

const invalidate = {
  tags: [CONTENT_TAGS.posts],
  paths: (doc: Record<string, any>) => [
    '/blog',
    '/sitemap.xml',
    '/rss.xml',
    ...(doc.slug ? [`/blog/${doc.slug}`] : []),
    ...((doc.tags ?? []) as string[]).map(tagPath).filter((path) => !path.endsWith('/')),
  ],
};

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'publishedAt', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data }) => previewURL(data?.slug ? `/blog/${data.slug}` : '/blog'),
      breakpoints: livePreviewBreakpoints,
    },
  },
  defaultSort: '-publishedAt',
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
      redirectOnSlugChange({ collection: 'posts', basePath: '/blog' }),
      revalidateCollectionChange(invalidate),
    ],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: LIMITS.title },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: LIMITS.postSummary,
    },
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'en',
      options: [
        { label: 'English', value: 'en' },
        { label: 'Bahasa Indonesia', value: 'id' },
      ],
      admin: { position: 'sidebar', description: 'The language the post is written in.' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
        description: 'Filled with today when the post is first published.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            !value && data?._status === 'published' ? new Date().toISOString() : value,
        ],
      },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      required: true,
      minRows: 1,
      maxRows: 3,
      maxLength: LIMITS.tag,
      admin: { position: 'sidebar', description: '1 to 3 tags, each up to 16 characters.' },
    },
    {
      name: 'image',
      label: 'Cover image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Thumbnail on the blog list and the share image.' },
    },
    { name: 'body', type: 'richText', required: true, editor: postBodyEditor },
    slugField({ collection: 'posts', from: 'title' }),
  ],
};
