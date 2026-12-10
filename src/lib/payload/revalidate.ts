import { revalidatePath, revalidateTag } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload';
import type { ContentTag } from '@/lib/content/tags';

// `revalidateTag` and `revalidatePath` only work inside a Next.js request. Scripts (seed,
// migrations, imports) set `context: { disableRevalidate: true }` on their Local API calls
// to skip them, and anything that still throws outside a request is swallowed.
const REVALIDATE_PROFILE = { expire: 0 } as const; // the next request blocks on fresh data

type Targets = {
  // Tags the Payload content adapter reads under (src/lib/content/tags.ts).
  tags: ContentTag[];
  // Public pages that render this content. Pass a function for per-entry paths.
  paths?: string[] | ((doc: Record<string, any>) => string[]);
  // Revalidate the layout as a whole, for content shown on every page (navigation, footer).
  layout?: boolean;
};

// Admin autosaves arrive as `?autosave=true`. `req.query` is the raw parsed query string, so
// the value is the string 'true' there; a boolean is accepted too in case a caller sets it.
const isAutosave = (req: PayloadRequest) =>
  req.query?.autosave === true || req.query?.autosave === 'true';

const shouldSkip = (req: PayloadRequest) =>
  Boolean(req.context?.disableRevalidate) || isAutosave(req);

const revalidateTargets = (
  req: PayloadRequest,
  { tags, paths, layout }: Targets,
  docs: Array<Record<string, any> | undefined>,
) => {
  try {
    for (const tag of tags) revalidateTag(tag, REVALIDATE_PROFILE);
    if (layout) revalidatePath('/', 'layout');

    const resolved = new Set<string>();
    for (const doc of docs) {
      if (!doc) continue;
      for (const path of typeof paths === 'function' ? paths(doc) : (paths ?? [])) {
        resolved.add(path);
      }
    }
    for (const path of resolved) revalidatePath(path);
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: 'Skipped revalidation outside a Next.js request' });
  }
};

// Entries with drafts only affect the site while published, or when they stop being published.
const affectsSite = (doc: Record<string, any>, previousDoc?: Record<string, any>) =>
  doc._status === undefined || doc._status === 'published' || previousDoc?._status === 'published';

export const revalidateCollectionChange =
  (targets: Targets): CollectionAfterChangeHook =>
  ({ doc, previousDoc, req }) => {
    if (shouldSkip(req) || !affectsSite(doc, previousDoc)) return doc;
    revalidateTargets(req, targets, [doc, previousDoc]);
    return doc;
  };

export const revalidateCollectionDelete =
  (targets: Targets): CollectionAfterDeleteHook =>
  ({ doc, req }) => {
    if (shouldSkip(req)) return doc;
    revalidateTargets(req, targets, [doc]);
    return doc;
  };

export const revalidateGlobalChange =
  (targets: Targets): GlobalAfterChangeHook =>
  ({ doc, req }) => {
    if (shouldSkip(req)) return doc;
    revalidateTargets(req, targets, [doc]);
    return doc;
  };
