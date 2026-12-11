import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Payload } from 'payload';

// Turns every image URL the content points at into a Media document. A Media is identified by
// its `sourceUrl`, so a second run finds the records of the first and uploads nothing.

// 0, a negative or a non-numeric value would start no workers and import nothing, so it is ignored.
const requestedConcurrency = Number(process.env.MIGRATE_CONCURRENCY);
const CONCURRENCY =
  Number.isInteger(requestedConcurrency) && requestedConcurrency > 0 ? requestedConcurrency : 1;
const ATTEMPTS = 3;
const FETCH_TIMEOUT_MS = 30_000;
const PUBLIC_DIR = path.join(process.cwd(), 'public');

const MIME_BY_EXTENSION: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export type MediaOutcome = 'created' | 'reused' | 'would-create' | 'failed';

type Request = { source: string; alt: string; owner: string };

export type MediaResult = {
  source: string;
  outcome: MediaOutcome;
  // Absent for a failure, and for 'would-create' during a dry run.
  id?: number;
  error?: string;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const withRetries = async <T>(label: string, task: () => Promise<T>): Promise<T> => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (attempt < ATTEMPTS) await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw new Error(
    `${label}: ${lastError instanceof Error ? lastError.message : String(lastError)}`,
  );
};

const isLocal = (source: string) => source.startsWith('/');

// 'https://bucket.bhsk.dev/a%20(2).png' -> 'a-2-.png'. Payload keeps the name in the bucket key.
const toFilename = (source: string) => {
  const base = decodeURIComponent(
    new URL(source, 'https://local.invalid').pathname.split('/').pop() ?? '',
  );
  const ext = path.extname(base);
  const stem = base
    .slice(0, base.length - ext.length)
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${stem || 'image'}${ext.toLowerCase()}`;
};

const mimeFor = (source: string, header?: string | null) => {
  const fromHeader = header?.split(';')[0]?.trim().toLowerCase();
  if (fromHeader?.startsWith('image/')) return fromHeader;
  // A header naming another type (an HTML error page served with 200) is not an image, whatever
  // the extension says. Only a missing or generic header falls back to the extension.
  if (fromHeader && fromHeader !== 'application/octet-stream') return undefined;
  return MIME_BY_EXTENSION[
    path.extname(new URL(source, 'https://local.invalid').pathname).toLowerCase()
  ];
};

const load = async (source: string) => {
  if (isLocal(source)) {
    const data = await readFile(path.join(PUBLIC_DIR, source));
    const mimetype = mimeFor(source);
    if (!mimetype) throw new Error('unknown image type');
    return { data, mimetype };
  }
  const response = await fetch(source, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const mimetype = mimeFor(source, response.headers.get('content-type'));
  if (!mimetype) throw new Error(`not an image (${response.headers.get('content-type')})`);
  return { data: Buffer.from(await response.arrayBuffer()), mimetype };
};

// Dry run: only checks the file can be read, without downloading it.
const probe = async (source: string) => {
  if (isLocal(source)) {
    await readFile(path.join(PUBLIC_DIR, source));
    return;
  }
  const response = await fetch(source, {
    method: 'HEAD',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
};

export class MediaImporter {
  private readonly requests = new Map<string, Request>();
  private readonly results = new Map<string, MediaResult>();

  constructor(
    private readonly payload: Payload,
    private readonly dryRun: boolean,
  ) {}

  /** Registers an image. The first owner to ask for a URL decides the alt text. */
  want(source: string, alt: string, owner: string) {
    if (!this.requests.has(source)) {
      this.requests.set(source, {
        source,
        alt: alt.replace(/\s+/g, ' ').trim().slice(0, 200),
        owner,
      });
    }
  }

  get sources() {
    return [...this.requests.keys()];
  }

  /** Imports everything registered with `want`. Safe to call once, after the last `want`. */
  async run(onProgress: (done: number, total: number) => void) {
    const existing = await withRetries('media lookup', () =>
      this.payload.find({
        collection: 'media',
        limit: 0,
        pagination: false,
        depth: 0,
        overrideAccess: true,
        select: { sourceUrl: true },
      }),
    );
    const bySource = new Map<string, number>();
    for (const doc of existing.docs) {
      if (doc.sourceUrl) bySource.set(doc.sourceUrl, doc.id);
    }

    const queue = [...this.requests.values()];
    let done = 0;

    const worker = async () => {
      for (let request = queue.shift(); request; request = queue.shift()) {
        this.results.set(request.source, await this.import(request, bySource));
        onProgress(++done, this.requests.size);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  }

  private async import(
    { source, alt, owner }: Request,
    bySource: Map<string, number>,
  ): Promise<MediaResult> {
    const existingId = bySource.get(source);
    if (existingId !== undefined) return { source, outcome: 'reused', id: existingId };

    try {
      if (this.dryRun) {
        await withRetries(`${source} (${owner})`, () => probe(source));
        return { source, outcome: 'would-create' };
      }

      const file = await withRetries(`${source} (${owner})`, () => load(source));
      const doc = await withRetries(`${source} (${owner})`, async () => {
        // A create that committed but lost its response would hit the unique `sourceUrl` index
        // on retry, so each attempt first looks for the record an earlier attempt made.
        const { docs } = await this.payload.find({
          collection: 'media',
          where: { sourceUrl: { equals: source } },
          limit: 1,
          depth: 0,
          pagination: false,
          overrideAccess: true,
        });
        return (
          docs[0] ??
          (await this.payload.create({
            collection: 'media',
            data: { alt, sourceUrl: source },
            file: {
              data: file.data,
              mimetype: file.mimetype,
              name: toFilename(source),
              size: file.data.length,
            },
            overrideAccess: true,
            context: { disableRevalidate: true },
          }))
        );
      });
      return { source, outcome: 'created', id: doc.id };
    } catch (error) {
      return {
        source,
        outcome: 'failed',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /** The Media id for a source. `undefined` for a failure or during a dry run. */
  idFor(source: string): number | undefined {
    return this.results.get(source)?.id;
  }

  outcomeFor(source: string): MediaOutcome | undefined {
    return this.results.get(source)?.outcome;
  }

  get summary() {
    const all = [...this.results.values()];
    const count = (outcome: MediaOutcome) =>
      all.filter((result) => result.outcome === outcome).length;
    return {
      total: all.length,
      created: count('created'),
      reused: count('reused'),
      wouldCreate: count('would-create'),
      failures: all.filter((result) => result.outcome === 'failed'),
    };
  }
}
