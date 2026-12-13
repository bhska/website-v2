// Applies the December 2026 content update to the CMS:
//
//   - creates the "GDG Semarang App" work, with its screenshots from public/images/works, if no
//     work has that title yet;
//   - rewrites the experience descriptions, some work descriptions, the page hero copy, the bio
//     and the site description to the plainer text now in src/lib/content/local-data.
//
// A text is replaced only while the stored value still equals the old text
// (scripts/update-copy/previous.ts), so anything edited in the admin since is left alone and
// reported. Safe to run again: what is already up to date is skipped.
// It writes with revalidation off (there is no Next.js request here); a new deployment reads
// fresh data because the content cache is keyed by deployment (src/lib/content/payload.ts).
//
//   bun scripts/update-copy.ts --dry-run   # print what would change, write nothing
//   bun scripts/update-copy.ts             # apply
import { getPayload } from 'payload';
import config from '@payload-config';
import {
  bioSeed,
  experienceSeeds,
  pageCopySeed,
  siteSeoSeed,
  workSeeds,
} from '@/lib/content/seed-data';
import type { RichTextDocument } from '@/lib/content/types';
import { toLexical } from './migrate-content/lexical';
import { MediaImporter, withRetries } from './migrate-content/media';
import { previous } from './update-copy/previous';

const dryRun = process.argv.includes('--dry-run');
const NEW_WORK_TITLE = 'GDG Semarang App';
// Before every migrated work (they start at 0), so it leads the list.
const NEW_WORK_ORDER = -1;

const payload = await getPayload({ config });
const write = { overrideAccess: true, context: { disableRevalidate: true } } as const;
const skipped: string[] = [];
let failed = false;

const same = (a: string | null | undefined, b: string) =>
  (a ?? '').replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();

type LexicalNode = { type?: string; text?: string; format?: number; children?: LexicalNode[] };
const paragraphsOf = (value: unknown) =>
  (value as { root?: LexicalNode } | null)?.root?.children ?? [];
const plainText = (value: unknown): string =>
  paragraphsOf(value)
    .map((paragraph) => (paragraph.children ?? []).map((node) => node.text ?? '').join(''))
    .join('\n\n');
// The migrated descriptions are paragraphs of unformatted text. Anything else (bold, a link, a
// heading) was added in the admin, even when the words still match.
const isPlain = (value: unknown) =>
  paragraphsOf(value).every(
    (paragraph) =>
      paragraph.type === 'paragraph' &&
      (paragraph.children ?? []).every((node) => node.type === 'text' && !node.format),
  );
// The local experiences hold plain paragraphs only, the same shape plainText reads.
const seedText = (document: RichTextDocument) => plainText(document);

/** What to do with one stored text: 'update', 'current' or 'edited' (left alone). */
const decide = (label: string, stored: string, old: string, next: string) => {
  if (same(stored, next)) return 'current' as const;
  if (same(stored, old)) {
    console.log(`  ${dryRun ? 'would update' : 'update'} ${label}`);
    return 'update' as const;
  }
  skipped.push(label);
  console.log(`  skip ${label}: changed in the admin since, left alone`);
  return 'edited' as const;
};

const step = async (name: string, task: () => Promise<void>) => {
  console.log(`${name}:`);
  try {
    await task();
  } catch (error) {
    failed = true;
    console.error(`  failed: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const createWork = async () => {
  const seed = workSeeds.find((work) => work.title === NEW_WORK_TITLE);
  if (!seed) throw new Error(`${NEW_WORK_TITLE} is not in the local works`);
  const count = () =>
    payload.count({ collection: 'works', where: { title: { equals: seed.title } }, ...write });
  if ((await withRetries('works', count)).totalDocs > 0) {
    console.log('  already there');
    return;
  }

  const images = seed.images ?? [];
  const media = new MediaImporter(payload, dryRun);
  for (const [index, src] of images.entries()) {
    media.want(src, `${seed.title} screenshot ${index + 1}`, seed.title);
  }
  await media.run(() => {});
  const { failures } = media.summary;
  if (failures.length > 0) {
    throw new Error(failures.map((failure) => `${failure.source}: ${failure.error}`).join('; '));
  }
  console.log(`  ${dryRun ? 'would create' : 'create'} ${seed.title} with ${images.length} images`);
  if (dryRun) return;

  await withRetries(seed.title, async () => {
    // A create that committed before its connection dropped must not run twice.
    if ((await count()).totalDocs > 0) return;
    await payload.create({
      collection: 'works',
      data: {
        title: seed.title,
        description: seed.description,
        client: seed.client,
        category: seed.category,
        year: Number(seed.year),
        participation: seed.participation,
        techStack: [...(seed.techStack ?? [])],
        images: images.map((src) => media.idFor(src) as number),
        url: seed.url,
        highlighted: false,
        order: NEW_WORK_ORDER,
        _status: 'published',
      } as never,
      ...write,
    });
  });
};

const updateExperiences = async () => {
  const { docs } = await withRetries('experiences', () =>
    payload.find({
      collection: 'experiences',
      limit: 0,
      pagination: false,
      depth: 0,
      select: { organization: true, description: true },
      ...write,
    }),
  );
  for (const [organization, old] of Object.entries(previous.experiences)) {
    const seed = experienceSeeds.find((experience) => experience.organization === organization);
    const doc = docs.find((stored) => stored.organization === organization);
    if (!seed || !doc) {
      skipped.push(`experience ${organization}`);
      console.log(`  skip ${organization}: not found`);
      continue;
    }
    const label = `experience ${organization}`;
    // A formatted description counts as edited: it no longer reads as plain text alone.
    const stored = isPlain(doc.description) ? plainText(doc.description) : `(formatted) ${old}`;
    if (decide(label, stored, old, seedText(seed.description)) !== 'update') continue;
    if (dryRun) continue;
    await withRetries(label, () =>
      payload.update({
        collection: 'experiences',
        id: doc.id,
        data: { description: toLexical(seed.description) } as never,
        ...write,
      }),
    );
  }
};

const updateWorks = async () => {
  const findWork = (title: string, draft: boolean) =>
    withRetries(title, () =>
      payload.find({
        collection: 'works',
        where: { title: { equals: title } },
        limit: 1,
        depth: 0,
        pagination: false,
        draft,
        select: { description: true },
        ...write,
      }),
    );
  for (const [title, old] of Object.entries(previous.works)) {
    const seed = workSeeds.find((work) => work.title === title);
    const published = (await findWork(title, false)).docs[0];
    // With draft: true Payload returns the newest version, a pending draft if there is one.
    const latest = (await findWork(title, true)).docs[0];
    if (!seed || !published || !latest) {
      skipped.push(`work ${title}`);
      console.log(`  skip ${title}: not found`);
      continue;
    }
    const label = `work ${title}`;
    // An unpublished edit in the admin counts as an edit: publishing over it would drop it.
    const stored = same(latest.description, published.description)
      ? published.description
      : `(pending draft) ${latest.description}`;
    if (decide(label, stored, old, seed.description) !== 'update' || dryRun) continue;
    await withRetries(label, () =>
      payload.update({
        collection: 'works',
        id: published.id,
        data: { description: seed.description, _status: 'published' } as never,
        ...write,
      }),
    );
  }
};

const updatePageCopy = async () => {
  const stored = (await withRetries('page-copy', () =>
    payload.findGlobal({ slug: 'page-copy', depth: 0, ...write }),
  )) as unknown as Record<string, Record<string, string>>;
  const data: Record<string, Record<string, string>> = {};
  for (const [page, fields] of Object.entries(previous.pageCopy)) {
    for (const [field, old] of Object.entries(fields as Record<string, string>)) {
      const next = (pageCopySeed as Record<string, Record<string, string>>)[page]?.[field];
      if (next === undefined) continue;
      const label = `page copy ${page}.${field}`;
      if (decide(label, stored[page]?.[field] ?? '', old, next) === 'update') {
        data[page] = { ...stored[page], ...data[page], [field]: next };
      }
    }
  }
  if (dryRun || Object.keys(data).length === 0) return;
  await withRetries('page-copy', () =>
    payload.updateGlobal({ slug: 'page-copy', data: data as never, ...write }),
  );
};

const updateSiteSettings = async () => {
  const stored = await withRetries('site-settings', () =>
    payload.findGlobal({ slug: 'site-settings', depth: 0, ...write }),
  );
  const data: Record<string, unknown> = {};
  if (decide('bio', stored.person.bio ?? '', previous.bio, bioSeed) === 'update') {
    data.person = { ...stored.person, bio: bioSeed };
  }
  if (
    decide(
      'site description',
      stored.seo.description,
      previous.seoDescription,
      siteSeoSeed.description,
    ) === 'update'
  ) {
    data.seo = { ...stored.seo, description: siteSeoSeed.description };
  }
  if (dryRun || Object.keys(data).length === 0) return;
  await withRetries('site-settings', () =>
    payload.updateGlobal({ slug: 'site-settings', data: data as never, ...write }),
  );
};

console.log(dryRun ? 'DRY RUN: nothing is written.' : 'Updating...');
await step('New work', createWork);
await step('Experiences', updateExperiences);
await step('Works', updateWorks);
await step('Page copy', updatePageCopy);
await step('Site settings', updateSiteSettings);
if (skipped.length > 0) console.log(`\nLeft alone (${skipped.length}): ${skipped.join(', ')}`);
process.exit(failed ? 1 : 0);
