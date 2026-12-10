import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { LIMITS, orderField, urlField } from '@/lib/payload/fields';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { slugField } from '@/lib/payload/slug';

const invalidate = { tags: [CONTENT_TAGS.certificates], paths: ['/about'] };

export const Certificates: CollectionConfig = {
  slug: 'certificates',
  labels: { singular: 'Certificate', plural: 'Certificates' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'year', 'credentialId', 'updatedAt'],
  },
  access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    afterChange: [revalidateCollectionChange(invalidate)],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: LIMITS.title },
    { name: 'year', type: 'number', required: true, min: 1990, max: 2100, index: true },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'credentialId',
      type: 'text',
      maxLength: LIMITS.name,
      admin: { description: 'The ID the issuer prints on the credential, if any.' },
    },
    urlField({
      name: 'credentialUrl',
      label: 'Credential URL',
      admin: { description: 'Where the credential can be verified.' },
    }),
    orderField(),
    slugField({ collection: 'certificates', from: 'title' }),
  ],
};
