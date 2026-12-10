import { APIError } from 'payload';
import type { CollectionBeforeDeleteHook, Field } from 'payload';

// Media is referenced by upload fields all over the CMS (required ones such as a Work's images
// or a Certificate's image, plus the SEO plugin's share image). The database would either
// reject the delete (NOT NULL columns with ON DELETE SET NULL) or silently blank an image, so
// the delete is refused up front with a readable message.
//
// Not covered: images embedded in rich text bodies, which are stored inside the editor JSON.

const MEDIA = 'media';

type FieldPath = string[];

// Only fields that point at Media alone. Polymorphic relationships (Payload's lock and
// preference records) cannot be filtered by the database layer and never hold Media content.
const pointsAtMedia = (field: Field): boolean =>
  (field.type === 'upload' || field.type === 'relationship') && field.relationTo === MEDIA;

// Every path (as name segments) of fields that can hold a Media reference.
const findMediaPaths = (fields: Field[], prefix: FieldPath = []): FieldPath[] =>
  fields.flatMap((field): FieldPath[] => {
    if (field.type === 'tabs') {
      return field.tabs.flatMap((tab) =>
        findMediaPaths(tab.fields, 'name' in tab && tab.name ? [...prefix, tab.name] : prefix),
      );
    }
    if (field.type === 'row' || field.type === 'collapsible') {
      return findMediaPaths(field.fields, prefix);
    }
    if (field.type === 'group' || field.type === 'array') {
      return findMediaPaths(field.fields, 'name' in field ? [...prefix, field.name] : prefix);
    }
    if ('name' in field && pointsAtMedia(field)) return [[...prefix, field.name]];
    return [];
  });

// Values found at `path` inside a document, flattening arrays on the way.
const valuesAt = (data: unknown, path: FieldPath): unknown[] => {
  if (data == null) return [];
  if (Array.isArray(data)) return data.flatMap((item) => valuesAt(item, path));
  if (path.length === 0) return [data];
  const [head, ...rest] = path;
  return valuesAt((data as Record<string, unknown>)[head as string], rest);
};

const holdsId = (value: unknown, id: number | string) =>
  value != null &&
  String(typeof value === 'object' ? (value as { id?: unknown }).id : value) === String(id);

export const guardMediaDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { payload } = req;
  const usedBy: string[] = [];

  for (const collection of payload.config.collections) {
    if (collection.slug === MEDIA || collection.slug.startsWith('payload-')) continue;
    for (const path of findMediaPaths(collection.fields)) {
      const { totalDocs } = await payload.count({
        collection: collection.slug,
        where: { [path.join('.')]: { equals: id } },
        overrideAccess: true,
        req,
      });
      if (totalDocs > 0) usedBy.push(`${collection.labels?.plural ?? collection.slug}`.toString());
    }
  }

  for (const global of payload.config.globals) {
    const doc = await payload.findGlobal({
      slug: global.slug,
      depth: 0,
      overrideAccess: true,
      req,
    });
    const inUse = findMediaPaths(global.fields).some((path) =>
      valuesAt(doc, path).some((value) => holdsId(value, id)),
    );
    if (inUse) usedBy.push(`${global.label ?? global.slug}`.toString());
  }

  if (usedBy.length > 0) {
    const where = [...new Set(usedBy)].join(', ');
    throw new APIError(
      `This image is still used by: ${where}. Replace or remove it there first, then delete it.`,
      409,
      null,
      true,
    );
  }
};
