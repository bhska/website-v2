import { slugify } from '@/lib/content/slug';
import type { PostSummary } from '@/lib/content/types';

// Post tags are free text ("Next.js", "Drone"). Their pages live at /blog/tags/<slug>, with the
// slug made the same way as every other slug on the site, so two spellings of one tag share a page.

export const tagSlug = (tag: string): string => slugify(tag);

/** The tags of a post without repeats: the CMS allows the same tag twice, or two spellings of one. */
export const uniqueTags = (tags: string[]): string[] => {
  const seen = new Set<string>();
  return tags.filter((tag) => {
    const slug = tagSlug(tag);
    if (!slug || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
};

export const tagPath = (tag: string): string => `/blog/tags/${tagSlug(tag)}`;

export type TagSummary = {
  slug: string;
  // The spelling of the first post (newest first) that uses the tag.
  label: string;
  posts: PostSummary[];
};

/** Every tag used by `posts`, with its posts in the order given. Tags with no usable slug are skipped. */
export const collectTags = (posts: PostSummary[]): TagSummary[] => {
  const tags = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const tag of post.tags) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const entry = tags.get(slug) ?? { slug, label: tag, posts: [] };
      if (!entry.posts.includes(post)) entry.posts.push(post);
      tags.set(slug, entry);
    }
  }
  return [...tags.values()];
};

const MAX_RELATED = 3;

/**
 * Up to three other posts, the ones sharing the most tags with `current` first and the newest
 * first among equals. Posts sharing nothing come last, so a post with unique tags still gets
 * suggestions. `posts` is expected newest first, as the content source returns it.
 */
export const relatedPosts = (
  current: PostSummary,
  posts: PostSummary[],
  limit = MAX_RELATED,
): { posts: PostSummary[]; sharesTags: boolean } => {
  const own = new Set(current.tags.map(tagSlug).filter(Boolean));
  const ranked = posts
    .filter((post) => post.slug !== current.slug)
    .map((post, index) => ({
      post,
      index,
      shared: new Set(post.tags.map(tagSlug).filter((slug) => own.has(slug))).size,
    }))
    // Array#sort is stable, so equal scores keep the incoming newest-first order; `index` makes
    // that explicit for readers.
    .sort((a, b) => b.shared - a.shared || a.index - b.index)
    .slice(0, limit);

  return { posts: ranked.map((entry) => entry.post), sharesTags: (ranked[0]?.shared ?? 0) > 0 };
};
