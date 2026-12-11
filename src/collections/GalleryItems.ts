import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { LIMITS, orderField } from '@/lib/payload/fields';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { slugField } from '@/lib/payload/slug';

const invalidate = { tags: [CONTENT_TAGS.galleryItems], paths: ['/gallery', '/'] };

export const GalleryItems: CollectionConfig = {
  slug: 'gallery-items',
  labels: { singular: 'Gallery Item', plural: 'Gallery Items' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'image', 'updatedAt'],
  },
  access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    afterChange: [revalidateCollectionChange(invalidate)],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    {
      // Maps to `GalleryItem.label` in src/lib/content/types.ts.
      name: 'title',
      type: 'text',
      required: true,
      maxLength: LIMITS.shortLabel,
      admin: {
        description:
          'Short label, up to 24 characters. This is what the home page 3D gallery shows.',
      },
    },
    {
      name: 'caption',
      type: 'textarea',
      maxLength: LIMITS.summary,
      admin: { description: 'Optional longer caption, shown on the gallery page.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    orderField(),
    slugField({ collection: 'gallery-items', from: 'title' }),
  ],
};
