import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { LIMITS, orderField } from '@/lib/payload/fields';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { slugField } from '@/lib/payload/slug';

const invalidate = { tags: [CONTENT_TAGS.awards], paths: ['/about'] };

export const Awards: CollectionConfig = {
  slug: 'awards',
  labels: { singular: 'Award', plural: 'Awards' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'organization', 'year', 'updatedAt'],
  },
  access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    afterChange: [revalidateCollectionChange(invalidate)],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: LIMITS.title },
    { name: 'organization', type: 'text', required: true, maxLength: LIMITS.name },
    { name: 'year', type: 'number', required: true, min: 1990, max: 2100, index: true },
    { name: 'description', type: 'textarea', required: true, maxLength: LIMITS.summary },
    orderField(),
    slugField({ collection: 'awards', from: 'title' }),
  ],
};
