// Imports the site's file-backed content (src/lib/content/local-data and the MDX posts) into
// Payload through the Local API. Safe to run more than once: records are matched by `slug`
// (globals by name, images by `sourceUrl`), so a re-run updates what changed and creates nothing
// twice.
//
//   bun scripts/migrate-content.ts --dry-run   # print what would change, write nothing
//   bun scripts/migrate-content.ts             # import
//
// Meant for the first import. A re-run puts the file content back over the fields it sets, so
// it would undo edits made in the admin since. Writes `scripts/migration-report.md`.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { getPayload } from 'payload';
import type { CollectionSlug, Payload } from 'payload';
import config from '@payload-config';
import { awards } from '@/lib/content/local-data/awards';
import { certificates } from '@/lib/content/local-data/certificates';
import { experiences } from '@/lib/content/local-data/experiences';
import { galleryItems } from '@/lib/content/local-data/gallery';
import { navigation } from '@/lib/content/local-data/navigation';
import { contactLinks, pageCopy, person, siteSeo } from '@/lib/content/local-data/site';
import { works } from '@/lib/content/local-data/works';
import { withSlugs } from '@/lib/content/slug';
import type { RichTextDocument } from '@/lib/content/types';
import { ChangeLog, tidyTechStack, tidyText, toYear } from './migrate-content/changes';
import { differences } from './migrate-content/compare';
import { MediaImporter, withRetries } from './migrate-content/media';
import { convertMdx } from './migrate-content/markdown';
import { renderReport } from './migrate-content/report';
import type { ReportInput } from './migrate-content/report';

const dryRun = process.argv.includes('--dry-run');
const POSTS_DIR = path.join(process.cwd(), 'src', 'app', '(site)', 'blog', 'posts');
const REPORT_PATH = path.join(process.cwd(), 'scripts', 'migration-report.md');

const log = new ChangeLog();

// --- Small helpers -----------------------------------------------------------------------

// A day or month is stored at noon UTC, which is what the admin's date picker writes for
// day-only and month-only fields, so it never slips a day across time zones.
const noonUtc = (year: number, month: number, day = 1) =>
  new Date(Date.UTC(year, month - 1, day, 12)).toISOString();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 'Dec 2025' or '2025'. The year alone is a start of Jan, or an end of Dec.
const parseMonth = (text: string, bound: 'start' | 'end') => {
  const match = text.trim().match(/^(?:([A-Za-z]{3})\s+)?(\d{4})$/);
  if (!match) return undefined;
  const monthIndex = match[1]
    ? MONTHS.findIndex((m) => m.toLowerCase() === match[1]?.toLowerCase())
    : -1;
  if (match[1] && monthIndex < 0) return undefined;
  const year = Number(match[2]);
  const month = monthIndex >= 0 ? monthIndex + 1 : bound === 'start' ? 1 : 12;
  return { year, month, exact: monthIndex >= 0 };
};

const formatMonth = (iso: string) => {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

// The period labels only say a year for some roles. These months come from the role's own
// description (for example "since February 2024"), and are used for the start and end dates.
const MONTHS_FROM_DESCRIPTION: Record<
  string,
  { start?: [number, number]; end?: [number, number] }
> = {
  Lazuardy: { start: [2024, 10] },
  'Unit Pengelola dan Pelayanan Teknologi Informasi (UP2TI) FSM Universitas Diponegoro': {
    start: [2024, 2],
  },
  KodingWorks: { start: [2019, 12], end: [2023, 10] },
};

const textNode = (text: string, format = 0) => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
});

const toLexical = (document: RichTextDocument) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    // The local data holds paragraphs of plain or bold/italic text only.
    children: document.root.children.flatMap((paragraph) =>
      paragraph.type !== 'paragraph'
        ? []
        : [
            {
              type: 'paragraph',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              textFormat: 0,
              textStyle: '',
              children: paragraph.children.flatMap((node) =>
                node.type === 'text' ? [textNode(node.text, node.format)] : [],
              ),
            },
          ],
    ),
  },
});

// --- Planned writes ----------------------------------------------------------------------

type MediaLookup = (source: string) => number | undefined;

type PlannedDoc = {
  collection: CollectionSlug;
  slug: string;
  label: string;
  // Sources of every image the record needs. If one failed to import, the record is skipped.
  images: string[];
  build: (media: MediaLookup) => Record<string, unknown>;
};

const planned: PlannedDoc[] = [];
const payload: Payload = await getPayload({ config });
const media = new MediaImporter(payload, dryRun);
const postWarnings: { post: string; message: string }[] = [];
// MDX source of each post, converted to Lexical once the images it uses have ids.
const bodies = new Map<string, { content: string }>();

const wantImage = (source: string, alt: string, owner: string) => {
  media.want(source, alt, owner);
  return source;
};

// --- Works ---------------------------------------------------------------------------------

const planWorks = () => {
  const rawWorks = works as unknown as {
    title: string;
    description: string;
    client: string;
    category: string;
    year: string | number;
    participation?: string;
    techStack: string[];
    images?: string[];
    url?: string;
    highlighted?: boolean;
  }[];

  const seen = new Set<string>();
  withSlugs(rawWorks, (work) => work.title).forEach((work, order) => {
    const scope = `Work: ${work.title}`;
    const key = `${work.title}|${work.year}`;
    if (seen.has(key)) {
      log.record('Exact duplicates removed', scope, work.title, '(removed)');
      return;
    }
    seen.add(key);

    const client = tidyText(log, scope, work.client);
    const data = {
      title: tidyText(log, scope, work.title),
      description: tidyText(log, scope, work.description),
      client: log.record('Typos fixed', scope, client, client.replace('Challange', 'Challenge')),
      category: tidyText(log, scope, work.category),
      year: toYear(log, scope, work.year),
      participation: work.participation ? tidyText(log, scope, work.participation) : undefined,
      techStack: tidyTechStack(log, scope, work.techStack ?? []),
      url: work.url ? tidyText(log, scope, work.url) : undefined,
      highlighted: work.highlighted === true,
      order,
    };
    const images = (work.images ?? []).map((src, index, all) =>
      wantImage(
        src,
        all.length === 1 ? `${data.title} screenshot` : `${data.title} screenshot ${index + 1}`,
        scope,
      ),
    );

    planned.push({
      collection: 'works',
      slug: work.slug,
      label: scope,
      images,
      build: (id) => ({
        ...data,
        images: images.map((src) => id(src)),
        _status: 'published',
      }),
    });
  });
};

// --- Experiences -----------------------------------------------------------------------------

const planExperiences = () => {
  withSlugs(experiences, (experience) => experience.organization).forEach((experience) => {
    const scope = `Experience: ${experience.organization}`;
    const original = experience.period;
    // 'present' -> 'Present', like the other periods.
    const label = log.record(
      'Period label capitalised',
      scope,
      original,
      original.replace(/\bpresent\b/i, 'Present'),
    );

    const [startText = '', endText = ''] = label.split(/\s+-\s+/);
    const start = parseMonth(startText, 'start');
    if (!start) throw new Error(`${scope}: cannot read the start of "${original}"`);
    const isCurrent = /^present$/i.test(endText);
    const end = isCurrent ? undefined : parseMonth(endText, 'end');
    if (!isCurrent && !end) throw new Error(`${scope}: cannot read the end of "${original}"`);

    const refined = MONTHS_FROM_DESCRIPTION[experience.organization];
    const startMonth = refined?.start ?? [start.year, start.month];
    const endMonth = refined?.end ?? (end ? [end.year, end.month] : undefined);
    if (refined) {
      log.note(
        scope,
        `Start/end month taken from the role description (${[
          refined.start ? `start ${MONTHS[refined.start[1] - 1]} ${refined.start[0]}` : '',
          refined.end ? `end ${MONTHS[refined.end[1] - 1]} ${refined.end[0]}` : '',
        ]
          .filter(Boolean)
          .join(', ')}); the period label is unchanged.`,
      );
    }

    const startDate = noonUtc(startMonth[0] as number, startMonth[1] as number);
    const endDate = endMonth ? noonUtc(endMonth[0] as number, endMonth[1] as number) : undefined;

    // The dates alone can show 'Dec 2025 - Present'. When the label says anything else (a bare
    // year, say) it is kept as the override so the page reads as it does today.
    const fromDates = `${formatMonth(startDate)} - ${endDate ? formatMonth(endDate) : 'Present'}`;
    const periodLabel = fromDates === label ? undefined : label;
    if (!endDate && !isCurrent) throw new Error(`${scope}: no end date`);
    if (!endDate) log.note(scope, 'Current role: the end date is left empty.');

    const logo = wantImage(experience.logo, `${experience.organization} logo`, scope);
    const organization = tidyText(log, scope, experience.organization);
    const role = tidyText(log, scope, experience.role);

    planned.push({
      collection: 'experiences',
      slug: experience.slug,
      label: scope,
      images: [logo],
      build: (id) => ({
        organization,
        role,
        startDate,
        endDate,
        periodLabel,
        status: [...experience.status],
        description: toLexical(experience.description),
        logo: id(logo),
        url: experience.url,
      }),
    });
  });
};

// --- Awards -----------------------------------------------------------------------------------

const planAwards = () => {
  const rawAwards = awards as unknown as {
    title: string;
    organization: string;
    year: string | number;
    description: string;
  }[];

  withSlugs(rawAwards, (award) => award.title).forEach((award, order) => {
    const scope = `Award: ${award.title}`;
    const data = {
      title: tidyText(log, scope, award.title),
      organization: tidyText(log, scope, award.organization),
      year: toYear(log, scope, award.year),
      description: tidyText(log, scope, award.description),
      order,
    };
    planned.push({
      collection: 'awards',
      slug: award.slug,
      label: scope,
      images: [],
      build: () => data,
    });
  });
};

// --- Certificates ------------------------------------------------------------------------------

// The only credential ID with a clear typo: MikroTik IDs read 'YYMM' + exam code + number, and
// this one has a pipe where the 'I' of 'IPv6E' belongs (compare 2009SE2618, 2009TCE2537).
const CREDENTIAL_ID_FIXES: Record<string, string> = { '2009|Pv6E2674': '2009IPv6E2674' };

const planCertificates = () => {
  const raw = certificates as unknown as {
    title: string;
    year: number | string;
    image: string;
    credential?: string;
    credential_id?: string;
  }[];

  const credentialOwners = new Map<string, string[]>();

  withSlugs(raw, (certificate) => certificate.title).forEach((certificate, order) => {
    const scope = `Certificate: ${certificate.title}`;

    // Two keys held the credential ID (`credential` once, always empty, and `credential_id`).
    // Both become `credentialId`, and an empty value becomes no value.
    const rawId = (certificate.credential_id ?? certificate.credential ?? '').trim();
    if (certificate.credential !== undefined) {
      log.record('Credential fields unified', scope, '`credential`', '`credentialId`');
    }
    const credentialId = rawId
      ? log.record('Typos fixed', scope, rawId, CREDENTIAL_ID_FIXES[rawId] ?? rawId)
      : undefined;
    if (!rawId && certificate.credential_id !== undefined) {
      log.record('Empty credential IDs dropped', scope, '""', '(none)');
    }
    if (credentialId)
      credentialOwners.set(credentialId, [
        ...(credentialOwners.get(credentialId) ?? []),
        certificate.title,
      ]);

    // 'Mikrotik' -> the vendor's own spelling, which most of the titles already use.
    const title = log.record(
      'Brand names spelled as the vendor writes them',
      scope,
      tidyText(log, scope, certificate.title),
      tidyText(log, scope, certificate.title).replace(/\bMikrotik\b/g, 'MikroTik'),
    );
    const image = wantImage(certificate.image, title, scope);
    const year = toYear(log, scope, certificate.year);

    planned.push({
      collection: 'certificates',
      slug: certificate.slug,
      label: scope,
      images: [image],
      build: (id) => ({
        title,
        year,
        image: id(image),
        credentialId,
        order,
      }),
    });
  });

  for (const [credentialId, owners] of credentialOwners) {
    if (owners.length > 1) {
      log.note(
        'Certificates',
        `Credential ID ${credentialId} is used by ${owners.length} certificates (${owners.join('; ')}). Left as is: check which one is wrong.`,
      );
    }
  }
};

// --- Gallery -------------------------------------------------------------------------------------

const planGallery = () => {
  withSlugs(galleryItems, (item) => item.text).forEach((item, order) => {
    const scope = `Gallery item: ${item.text}`;
    const title = tidyText(log, scope, item.text);
    const image = wantImage(item.image, title, scope);
    planned.push({
      collection: 'gallery-items',
      slug: item.slug,
      label: scope,
      images: [image],
      build: (id) => ({ title, image: id(image), order }),
    });
  });
};

// --- Posts -----------------------------------------------------------------------------------------

const planPosts = async () => {
  const files = (await readdir(POSTS_DIR)).filter((file) => path.extname(file) === '.mdx').sort();

  for (const file of files) {
    const slug = path.basename(file, '.mdx');
    const scope = `Post: ${slug}`;
    const { data, content } = matter(await readFile(path.join(POSTS_DIR, file), 'utf-8'));

    const publishedAt =
      data.publishedAt instanceof Date
        ? data.publishedAt.toISOString().slice(0, 10)
        : String(data.publishedAt);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt))
      throw new Error(`${scope}: bad publishedAt "${publishedAt}"`);
    const [year, month, day] = publishedAt.split('-').map(Number) as [number, number, number];
    const tags = String(data.tag ?? '')
      .split(',')
      .map((tag) => tidyText(log, scope, tag))
      .filter(Boolean)
      // The Posts schema allows at most 3 tags (src/collections/Posts.ts); keep the first three.
      .slice(0, 3);

    // Images in the body are collected during the conversion so they can be imported first.
    const probe = await convertMdx(payload.config, content, ({ alt, source }) => {
      wantImage(source, alt || String(data.title), scope);
      return undefined;
    });
    for (const message of probe.warnings) postWarnings.push({ post: slug, message });

    const fields = {
      title: tidyText(log, scope, String(data.title)),
      summary: tidyText(log, scope, String(data.summary ?? '')),
      language: data.lang === 'id' ? 'id' : 'en',
      publishedAt: noonUtc(year, month, day),
      tags,
      _status: 'published',
    };

    planned.push({
      collection: 'posts',
      slug,
      label: scope,
      images: probe.images.map((image) => image.source),
      // `body` is added in `main`, once the images have ids.
      build: () => fields,
    });

    // The body needs the image ids, so it is converted again after the media import.
    bodies.set(slug, { content });
  }
};

// --- Globals -----------------------------------------------------------------------------------------

const planGlobals = () => {
  const avatar = wantImage(person.avatar, person.name, 'Site Settings');
  return {
    avatar,
    siteSettings: (id: MediaLookup) => ({
      person: {
        firstName: person.firstName,
        lastName: person.lastName,
        role: person.role,
        avatar: id(avatar),
        location: person.location,
        languages: [...person.languages],
      },
      contactLinks: contactLinks.map((link) => ({
        name: link.name,
        icon: link.icon,
        url: link.url,
      })),
      navigation: navigation.map((link) => ({ label: link.label, href: link.href })),
      seo: { title: siteSeo.title, description: siteSeo.description },
    }),
    pageCopy: () => ({
      home: pageCopy.home,
      about: pageCopy.about,
      work: pageCopy.work,
      experience: pageCopy.experience,
      gallery: pageCopy.gallery,
      blog: pageCopy.blog,
      contact: pageCopy.contact,
      uses: pageCopy.uses,
    }),
  };
};

// --- Run ---------------------------------------------------------------------------------------------

type Outcome = 'created' | 'updated' | 'unchanged' | 'skipped' | 'failed';
type Tally = Record<Outcome, number>;
const emptyTally = (): Tally => ({ created: 0, updated: 0, unchanged: 0, skipped: 0, failed: 0 });

const tallies = new Map<string, Tally>();
const problems: { label: string; message: string }[] = [];
const updates: { label: string; fields: string[] }[] = [];

const tally = (name: string, outcome: Outcome) => {
  const row = tallies.get(name) ?? emptyTally();
  row[outcome] += 1;
  tallies.set(name, row);
};

const upsert = async (doc: PlannedDoc, existing: Map<string, any>, resolve: MediaLookup) => {
  const missing = doc.images.filter((source) => media.outcomeFor(source) === 'failed');
  if (missing.length > 0) {
    tally(doc.collection, 'skipped');
    problems.push({
      label: doc.label,
      message: `skipped, image(s) failed to import: ${missing.join(', ')}`,
    });
    return;
  }

  const data = doc.build(resolve);
  const stored = existing.get(doc.slug);
  const withSlug = { ...data, slug: doc.slug };

  try {
    if (!stored) {
      if (!dryRun) {
        await withRetries(doc.label, () =>
          payload.create({
            collection: doc.collection,
            data: withSlug as never,
            draft: false,
            overrideAccess: true,
            context: { disableRevalidate: true },
          }),
        );
      }
      tally(doc.collection, 'created');
      return;
    }

    const changed = differences(withSlug, stored);
    if (changed.length === 0) {
      tally(doc.collection, 'unchanged');
      return;
    }
    updates.push({ label: doc.label, fields: changed });
    if (!dryRun) {
      await withRetries(doc.label, () =>
        payload.update({
          collection: doc.collection,
          id: stored.id,
          data: withSlug as never,
          draft: false,
          overrideAccess: true,
          context: { disableRevalidate: true },
        }),
      );
    }
    tally(doc.collection, 'updated');
  } catch (error) {
    tally(doc.collection, 'failed');
    problems.push({
      label: doc.label,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

const upsertGlobal = async (slug: 'site-settings' | 'page-copy', data: Record<string, unknown>) => {
  try {
    const stored = await withRetries(slug, () =>
      payload.findGlobal({ slug, depth: 0, overrideAccess: true }),
    );
    const changed = differences(data, stored);
    if (changed.length === 0) return tally(slug, 'unchanged');
    updates.push({ label: `Global: ${slug}`, fields: changed });
    tally(slug, 'updated');
    if (!dryRun) {
      await withRetries(slug, () =>
        payload.updateGlobal({
          slug,
          data: data as never,
          overrideAccess: true,
          context: { disableRevalidate: true },
        }),
      );
    }
  } catch (error) {
    tally(slug, 'failed');
    problems.push({
      label: `Global: ${slug}`,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

const main = async () => {
  console.log(`${dryRun ? 'DRY RUN: nothing is written.\n' : ''}Planning...`);
  planWorks();
  planExperiences();
  planAwards();
  planCertificates();
  planGallery();
  await planPosts();
  const globals = planGlobals();

  console.log(
    `Importing ${media.sources.length} images (${dryRun ? 'checking they can be read' : 'uploading to R2'})...`,
  );
  await media.run((done, total) => {
    if (done % 5 === 0 || done === total) console.log(`  images ${done}/${total}`);
  });
  const mediaSummary = media.summary;
  // Dry run: images that would be created have no id yet; any number does for comparing.
  const resolve: MediaLookup = (source) => media.idFor(source) ?? (dryRun ? -1 : undefined);

  // Post bodies, now that images have ids.
  for (const doc of planned.filter((entry) => entry.collection === 'posts')) {
    const body = bodies.get(doc.slug);
    if (!body) continue;
    const { state } = await convertMdx(payload.config, body.content, ({ source }) =>
      resolve(source),
    );
    const build = doc.build;
    doc.build = (id) => ({ ...build(id), body: state });
  }

  const collections = [
    'works',
    'experiences',
    'awards',
    'certificates',
    'gallery-items',
    'posts',
  ] as const;
  for (const collection of collections) {
    const stored = await withRetries(collection, () =>
      payload.find({ collection, limit: 0, pagination: false, depth: 0, overrideAccess: true }),
    );
    const existing = new Map<string, any>(stored.docs.map((doc: any) => [doc.slug, doc]));
    const mine = planned.filter((doc) => doc.collection === collection);
    for (const doc of mine) await upsert(doc, existing, resolve);

    const planSlugs = new Set(mine.map((doc) => doc.slug));
    for (const slug of existing.keys()) {
      if (!planSlugs.has(slug))
        log.note(collection, `"${slug}" exists in Payload but not in the files. Left alone.`);
    }
  }

  await upsertGlobal('site-settings', globals.siteSettings(resolve));
  await upsertGlobal('page-copy', globals.pageCopy());

  const input: ReportInput = {
    changes: log.changes,
    notes: log.notes,
    postWarnings,
    mediaFailures: mediaSummary.failures,
    sourceCounts: Object.fromEntries(
      [...new Set(planned.map((doc) => doc.collection))].map((name) => [
        name,
        planned.filter((doc) => doc.collection === name).length,
      ]),
    ),
    imageCount: media.sources.length,
  };

  console.log('\nResult');
  for (const [name, row] of tallies) {
    console.log(
      `  ${name.padEnd(14)} created ${row.created}  updated ${row.updated}  unchanged ${row.unchanged}  skipped ${row.skipped}  failed ${row.failed}`,
    );
  }
  console.log(
    `  ${'media'.padEnd(14)} ${dryRun ? `would create ${mediaSummary.wouldCreate}` : `created ${mediaSummary.created}`}  reused ${mediaSummary.reused}  failed ${mediaSummary.failures.length}`,
  );
  if (updates.length > 0) {
    console.log('\nChanged fields on existing records');
    for (const update of updates) console.log(`  ${update.label}: ${update.fields.join(', ')}`);
  }
  console.log(`\nCleanup changes: ${log.changes.length}   notes: ${log.notes.length}`);
  for (const warning of postWarnings) console.log(`  post ${warning.post}: ${warning.message}`);
  for (const failure of mediaSummary.failures)
    console.log(`  IMAGE FAILED ${failure.source}: ${failure.error}`);
  for (const problem of problems) console.log(`  PROBLEM ${problem.label}: ${problem.message}`);

  if (!dryRun) {
    await writeFile(REPORT_PATH, renderReport(input));
    console.log(`\nWrote ${path.relative(process.cwd(), REPORT_PATH)}`);
  }

  return problems.length + mediaSummary.failures.length;
};

let failures = 1;
try {
  failures = await main();
} finally {
  await payload.destroy();
}
process.exit(failures > 0 ? 1 : 0);
