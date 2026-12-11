import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { LIMITS, urlField } from '@/lib/payload/fields';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';
import { slugField } from '@/lib/payload/slug';

const invalidate = { tags: [CONTENT_TAGS.experiences], paths: ['/experience'] };

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  labels: { singular: 'Experience', plural: 'Experiences' },
  admin: {
    useAsTitle: 'organization',
    defaultColumns: ['organization', 'role', 'startDate', 'endDate', 'updatedAt'],
  },
  access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    afterChange: [revalidateCollectionChange(invalidate)],
    afterDelete: [revalidateCollectionDelete(invalidate)],
  },
  fields: [
    { name: 'organization', type: 'text', required: true, maxLength: LIMITS.name },
    { name: 'role', type: 'text', required: true, maxLength: 160 },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          index: true,
          admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' } },
        },
        {
          name: 'endDate',
          type: 'date',
          validate: (
            value: Date | string | null | undefined,
            { siblingData }: { siblingData: any },
          ) => {
            const start = siblingData?.startDate;
            if (!value || !start) return true;
            return (
              new Date(value) >= new Date(start) || 'The end date cannot be before the start date.'
            );
          },
          admin: {
            date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' },
            description: 'Leave empty for a current role.',
          },
        },
      ],
    },
    {
      name: 'periodLabel',
      type: 'text',
      maxLength: 60,
      admin: {
        description:
          'Optional. Replaces the period shown on the site, for example "2024 - Present". Leave empty to show the start and end dates.',
      },
    },
    {
      name: 'status',
      type: 'select',
      hasMany: true,
      // Selects have no `maxRows`. The database enum still rejects unknown values.
      validate: (value: string | string[] | null | undefined) =>
        !Array.isArray(value) || value.length <= 3 || 'Choose at most 3 badges.',
      options: [
        { label: 'Remote', value: 'remote' },
        { label: 'Hybrid', value: 'hybrid' },
        { label: 'Onsite', value: 'onsite' },
        { label: 'Freelance', value: 'freelance' },
        { label: 'Full-time', value: 'full-time' },
        { label: 'Part-time', value: 'part-time' },
        { label: 'Contract', value: 'contract' },
        { label: 'Internship', value: 'internship' },
      ],
      admin: { description: 'Work mode and contract type badges.' },
    },
    { name: 'description', type: 'richText', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
    urlField({ name: 'url', label: 'URL' }),
    slugField({ collection: 'experiences', from: ['organization', 'role'] }),
  ],
};
