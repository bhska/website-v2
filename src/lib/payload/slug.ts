import { ValidationError } from 'payload';
import type { CollectionSlug, FieldHook, TextField } from 'payload';

const MAX_SLUG_LENGTH = 120;

// 'Lazuardy is now registered in Indonesia!' -> 'lazuardy-is-now-registered-in-indonesia'
export const slugify = (input: string): string =>
  input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');

// Used when the source text has no ASCII letters or digits (for example only emoji).
const FALLBACK_SLUG = 'item';
const MAX_ATTEMPTS = 50;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type SlugFieldOptions = {
  collection: CollectionSlug;
  // Field name(s) the slug is built from on create, joined with a space.
  from: string | string[];
};

/**
 * Unique, indexed URL segment. Generated from the source field(s) when the entry is created
 * and no slug was typed, editable afterwards, and never regenerated on update. A collision on
 * create gets a numeric suffix (`my-post-2`).
 */
export const slugField = ({ collection, from }: SlugFieldOptions): TextField => {
  const sources = Array.isArray(from) ? from : [from];

  const beforeValidate: FieldHook = async ({ value, data, operation, req }) => {
    if (typeof value === 'string' && value.trim() !== '') return slugify(value);
    if (operation !== 'create') return value;

    const source = sources
      .map((name) => data?.[name])
      .filter((part): part is string => typeof part === 'string')
      .join(' ')
      .trim();
    // Nothing typed yet (an untitled draft): leave the slug empty.
    if (!source) return value;
    const base = slugify(source) || FALLBACK_SLUG;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const suffix = attempt === 1 ? '' : `-${attempt}`;
      // Cut the base first and drop a dash the cut may leave, so the suffix never follows `--`.
      const candidate = `${base.slice(0, MAX_SLUG_LENGTH - suffix.length).replace(/-+$/g, '')}${suffix}`;
      const { totalDocs } = await req.payload.count({
        collection,
        where: { slug: { equals: candidate } },
        req,
        overrideAccess: true,
      });
      if (totalDocs === 0) return candidate;
    }
    throw new ValidationError({
      collection,
      errors: [
        { path: 'slug', message: 'Could not find a free slug. Type one in the Slug field.' },
      ],
      req,
    });
  };

  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    maxLength: MAX_SLUG_LENGTH,
    validate: (value: string | null | undefined) =>
      !value || SLUG_PATTERN.test(value) || 'Use lowercase letters, numbers and single dashes.',
    hooks: { beforeValidate: [beforeValidate] },
    admin: {
      position: 'sidebar',
      description:
        'The URL segment. Generated from the title when the entry is created. Changing it later breaks the old URL.',
    },
  };
};
