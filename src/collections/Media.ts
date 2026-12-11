import type { CollectionConfig } from 'payload';
import { CONTENT_TAGS } from '@/lib/content/tags';
import { isLoggedIn, isPublic } from '@/lib/payload/access';
import { guardMediaDelete } from '@/lib/payload/media-references';
import { revalidateCollectionChange, revalidateCollectionDelete } from '@/lib/payload/revalidate';

// Uploaded files live in the R2 bucket under `cms/` (see payload.config.ts) and are served
// straight from bucket.bhsk.dev, never through this app.
const invalidateMedia = { tags: [CONTENT_TAGS.media], layout: true };

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
    description: 'Images used by posts, works, experiences and the gallery.',
  },
  access: {
    read: isPublic,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 320, height: 240, position: 'centre' },
      { name: 'card', width: 960 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  hooks: {
    beforeDelete: [guardMediaDelete],
    // Uploading a file changes no page. Editing or deleting one can (alt text, a replaced file).
    afterChange: [
      (args) =>
        args.operation === 'create' ? args.doc : revalidateCollectionChange(invalidateMedia)(args),
    ],
    afterDelete: [revalidateCollectionDelete(invalidateMedia)],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      maxLength: 200,
      admin: { description: 'Describe the image for screen readers and search engines.' },
    },
    {
      // Set by scripts/migrate-content.ts to the URL the image was imported from, so a re-run
      // reuses this record instead of uploading the file again. Not editable from the admin.
      name: 'sourceUrl',
      type: 'text',
      unique: true,
      index: true,
      access: { create: () => false, update: () => false },
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Where the image was imported from. Set by the content migration.',
      },
    },
  ],
};
