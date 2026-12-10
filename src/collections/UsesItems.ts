import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { LIMITS, orderField, urlField } from '@/lib/payload/fields';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { slugField } from '@/lib/payload/slug';

const invalidate = { tags: [CONTENT_TAGS.usesItems], paths: ['/uses'] };

export const UsesItems: CollectionConfig = {
  slug: 'uses-items',
  labels: { singular: 'Uses Item', plural: 'Uses Items' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'updatedAt'],
  },
  access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    afterChange: [revalidateCollectionChange(invalidate)],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: LIMITS.name },
    {
      name: 'category',
      type: 'text',
      required: true,
      maxLength: LIMITS.label,
      admin: {
        description: 'Items with the same category are grouped, for example Editor or Hardware.',
      },
    },
    { name: 'description', type: 'textarea', maxLength: LIMITS.summary },
    urlField({ name: 'url', label: 'URL' }),
    { name: 'image', type: 'upload', relationTo: 'media' },
    orderField(),
    slugField({ collection: 'uses-items', from: 'name' }),
  ],
};
