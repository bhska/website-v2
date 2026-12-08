export const slugify = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Adds a slug derived from `getText` to each item. Collisions get a numeric suffix
 * (`-2`, `-3`, ...), so a slug is unique within the collection and stable as long as
 * the items keep their order.
 */
export const withSlugs = <T>(
  items: T[],
  getText: (item: T) => string,
): (T & { slug: string })[] => {
  const taken = new Set<string>();

  return items.map((item) => {
    const base = slugify(getText(item)) || 'item';
    let slug = base;
    for (let suffix = 2; taken.has(slug); suffix += 1) {
      slug = `${base}-${suffix}`;
    }
    taken.add(slug);

    return { ...item, slug };
  });
};
