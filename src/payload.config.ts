import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { s3Storage } from '@payloadcms/storage-s3';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Awards } from './collections/Awards';
import { Certificates } from './collections/Certificates';
import { Experiences } from './collections/Experiences';
import { GalleryItems } from './collections/GalleryItems';
import { Media } from './collections/Media';
import { Posts } from './collections/Posts';
import { Users } from './collections/Users';
import { UsesItems } from './collections/UsesItems';
import { Works } from './collections/Works';
import { PageCopy } from './globals/PageCopy';
import { SiteSettings } from './globals/SiteSettings';
import { CONTENT_TAGS } from './lib/content/tags';
import { env } from './lib/env';
import { MEDIA_BASE_URL } from './lib/image-hosts';
import { isLoggedIn, isPublic } from './lib/payload/access';
import { isCronRequest } from './lib/payload/cron';
import { siteEditor } from './lib/payload/editor';
import { oauthPlugins } from './lib/payload/oauth';
import { revalidateCollectionChange, revalidateCollectionDelete } from './lib/payload/revalidate';
import { getServerURL } from './lib/payload/server-url';
import { siteURL } from './resources/config';

// Node 20+ gives each resolved address only 250 ms to connect. Neon (us-east-1) is further
// than that from some networks, e.g. a laptop in Asia, and the connection then fails with
// ETIMEDOUT. Vercel runs in the same region as the database and is unaffected.
net.setDefaultAutoSelectFamilyAttemptTimeout?.(2500);

const dirname = path.dirname(fileURLToPath(import.meta.url));

// `bun run payload migrate` and the build script set this so DDL runs over Neon's direct
// (unpooled) connection. The app itself uses the pooled one.
const connectionString =
  process.env.PAYLOAD_MIGRATING === 'true' && env.DATABASE_URL_UNPOOLED
    ? env.DATABASE_URL_UNPOOLED
    : env.DATABASE_URL;

// SEO titles read '<title> · Bhaska', the same pattern as the site (src/lib/seo.ts).
const SEO_TITLE_SUFFIX = 'Bhaska';

export default buildConfig({
  serverURL: getServerURL(),
  secret: env.PAYLOAD_SECRET,
  telemetry: false,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: '· Bhaska CMS',
      // The site serves its own /api/og; keep Payload from registering a competing one.
      defaultOGImageType: 'off',
    },
    components: {
      afterLogin: ['/components/admin/OAuthButtons#OAuthButtons'],
    },
  },
  collections: [
    Posts,
    Works,
    Experiences,
    Awards,
    Certificates,
    GalleryItems,
    UsesItems,
    Media,
    Users,
  ],
  globals: [SiteSettings, PageCopy],
  editor: siteEditor,
  db: postgresAdapter({
    // Fail fast instead of hanging: a cold Neon compute can take ~15s to wake, and an idle
    // connection dropped by the network is otherwise never noticed by node-postgres.
    pool: {
      connectionString,
      max: 5,
      connectionTimeoutMillis: 30_000,
      idleTimeoutMillis: 10_000,
      keepAlive: true,
      query_timeout: 60_000,
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    // The schema changes through migrations (src/migrations) in every environment, so the
    // Neon database is never altered by a dev server. Opt in with PAYLOAD_DB_PUSH=true
    // against a throwaway database.
    push: process.env.PAYLOAD_DB_PUSH === 'true',
  }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  jobs: {
    // Scheduled publish runs as a Payload job. Vercel has no long-lived process, so the
    // queue is drained by an HTTP call: GET /api/payload-jobs/run, from the daily cron in
    // vercel.json (which sends `Authorization: Bearer $CRON_SECRET`) or by a logged-in owner.
    access: {
      run: ({ req }) => {
        if (isLoggedIn({ req })) return true;
        return isCronRequest(req.headers, env.CRON_SECRET);
      },
    },
  },
  plugins: [
    s3Storage({
      collections: {
        media: {
          prefix: 'cms',
          // Files are public: link straight to the bucket instead of streaming them
          // through a function.
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            [MEDIA_BASE_URL, prefix, encodeURIComponent(filename)].filter(Boolean).join('/'),
        },
      },
      bucket: env.S3_BUCKET,
      config: {
        endpoint: env.S3_ENDPOINT,
        region: env.S3_REGION,
        forcePathStyle: true,
        credentials: {
          accessKeyId: env.S3_ACCESS_KEY_ID,
          secretAccessKey: env.S3_SECRET_ACCESS_KEY,
        },
        // R2 rejects the CRC32 checksum headers AWS SDK v3 sends by default.
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
      },
    }),
    seoPlugin({
      collections: ['posts', 'works'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? ''} · ${SEO_TITLE_SUFFIX}`,
      generateDescription: ({ doc }) => doc?.summary ?? doc?.description ?? '',
      generateImage: ({ doc }) => doc?.image ?? doc?.images?.[0],
      generateURL: ({ doc, collectionConfig }) =>
        collectionConfig?.slug === 'posts'
          ? `${siteURL}/blog/${doc?.slug ?? ''}`
          : `${siteURL}/work/${doc?.slug ?? ''}`,
    }),
    // The redirects collection. Next.js reads it through src/lib/content/redirects.ts, which is
    // cached under the `redirects` tag that these hooks invalidate.
    redirectsPlugin({
      collections: ['posts', 'works'],
      overrides: {
        access: { read: isPublic, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
        hooks: {
          afterChange: [revalidateCollectionChange({ tags: [CONTENT_TAGS.redirects] })],
          afterDelete: [revalidateCollectionDelete({ tags: [CONTENT_TAGS.redirects] })],
        },
      },
    }),
    ...oauthPlugins(),
  ],
});
