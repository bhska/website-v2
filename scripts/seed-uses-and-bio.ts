// Seeds the two things the Phase 3b pages need that the content migration does not write:
//
//   - Uses Items, one per technology in the works' tech stacks (src/lib/content/local-data/uses.ts),
//     created by name. An item that already exists, however it was edited, is left untouched.
//   - `person.bio` of Site Settings, set to the About page's hero description, only while the
//     bio is empty.
//
// Nothing else is written or overwritten, so it is safe to run again and after admin edits.
// It writes with revalidation off (there is no Next.js request here); a new deployment reads
// fresh data because the content cache is keyed by deployment (src/lib/content/payload.ts).
//
//   bun scripts/seed-uses-and-bio.ts --dry-run   # print what would change, write nothing
//   bun scripts/seed-uses-and-bio.ts             # seed
import { getPayload } from 'payload';
import config from '@payload-config';
import { aboutHeroDescription, usesSeedItems as usesItems } from '@/lib/content/seed-data';
import { withRetries } from './migrate-content/media';

const dryRun = process.argv.includes('--dry-run');
const BIO_MAX_LENGTH = 300;

const normaliseName = (name: string) => name.replace(/\s+/g, ' ').trim().toLowerCase();

const payload = await getPayload({ config });

const seedUsesItems = async () => {
  const stored = await withRetries('uses-items', () =>
    payload.find({
      collection: 'uses-items',
      limit: 0,
      pagination: false,
      depth: 0,
      overrideAccess: true,
      select: { name: true },
    }),
  );
  const existing = new Set(stored.docs.map((doc) => normaliseName(doc.name)));

  let created = 0;
  for (const item of usesItems) {
    if (existing.has(normaliseName(item.name))) continue;
    console.log(`  ${dryRun ? 'would create' : 'create'} ${item.category}: ${item.name}`);
    if (!dryRun) {
      // Look the item up before every attempt: an insert that committed before its connection
      // dropped must not be inserted a second time by the retry.
      await withRetries(item.name, async () => {
        const { totalDocs } = await payload.count({
          collection: 'uses-items',
          where: { name: { equals: item.name } },
          overrideAccess: true,
        });
        if (totalDocs > 0) return;
        await payload.create({
          collection: 'uses-items',
          // The slug is generated from the name by the field's hook.
          data: { name: item.name, category: item.category, order: item.order } as never,
          overrideAccess: true,
          context: { disableRevalidate: true },
        });
      });
    }
    created += 1;
  }
  console.log(
    `Uses items: ${created} ${dryRun ? 'would be created' : 'created'}, ${usesItems.length - created} already there.`,
  );
};

const seedBio = async () => {
  const settings = await withRetries('site-settings', () =>
    payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }),
  );
  if (settings.person.bio?.trim()) {
    console.log('Bio: already set, left alone.');
    return;
  }

  const about = await withRetries('page-copy', () =>
    payload.findGlobal({ slug: 'page-copy', depth: 0, overrideAccess: true }),
  );
  const stored = about.about?.heroDescription?.trim();
  const bio = stored && stored.length <= BIO_MAX_LENGTH ? stored : aboutHeroDescription.trim();

  console.log(`Bio: ${dryRun ? 'would set' : 'setting'} "${bio.slice(0, 60)}..."`);
  if (dryRun) return;
  await withRetries('site-settings', () =>
    payload.updateGlobal({
      slug: 'site-settings',
      data: { person: { ...settings.person, bio } },
      overrideAccess: true,
      context: { disableRevalidate: true },
    }),
  );
};

let failed = false;
try {
  console.log(dryRun ? 'DRY RUN: nothing is written.' : 'Seeding...');
  await seedUsesItems();
  await seedBio();
} catch (error) {
  failed = true;
  console.error(error instanceof Error ? error.message : error);
} finally {
  await payload.destroy();
}
process.exit(failed ? 1 : 0);
