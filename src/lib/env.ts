import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  server: {
    BETTERSTACK_API_KEY: z.string().min(1),
    BETTERSTACK_URL: z.string().min(1),

    EDGE_CONFIG_ID: z.string().min(1),
    VERCEL_TOKEN: z.string().min(1),

    // Spotify
    SPOTIFY_CLIENT_ID: z.string().min(1),
    SPOTIFY_CLIENT_SECRET: z.string().min(1),
    SPOTIFY_REFRESH_TOKEN: z.string().min(1),

    // Added by Vercel
    VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1),

    // Payload CMS: database (Neon). The pooled URL serves the app, the unpooled one runs migrations.
    DATABASE_URL: z.string().min(1),
    // Required in production: `payload migrate` must not run through Neon's transaction pooler.
    DATABASE_URL_UNPOOLED:
      process.env.NODE_ENV === 'production' ? z.string().min(1) : z.string().min(1).optional(),
    PAYLOAD_SECRET: z.string().min(32),
    // Vercel sends `Authorization: Bearer $CRON_SECRET` on cron invocations.
    CRON_SECRET: z.string().min(16),

    // Payload CMS: media storage on Cloudflare R2 (S3 compatible).
    S3_BUCKET: z.string().min(1),
    S3_ENDPOINT: z.url(),
    S3_REGION: z.string().min(1).default('auto'),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),

    // Payload admin sign-in with GitHub / Google. A provider is enabled only when both
    // of its variables are set. ADMIN_EMAILS is the comma-separated allowlist of owners.
    ADMIN_EMAILS: z.string().optional(),
    GITHUB_CLIENT_ID: z.string().min(1).optional(),
    GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),

    // Overrides the public origin Payload uses (src/lib/payload/server-url.ts).
    SERVER_URL: z.url().optional(),

    // Only read by scripts/seed-admin.ts.
    ADMIN_EMAIL: z.email().optional(),
    ADMIN_PASSWORD: z.string().min(12).optional(),
  },
  client: {
    NEXT_PUBLIC_LOGO_DEV_TOKEN: z.string().min(1).startsWith('pk_'),
  },
  runtimeEnv: {
    BETTERSTACK_API_KEY: process.env.BETTERSTACK_API_KEY,
    BETTERSTACK_URL: process.env.BETTERSTACK_URL,

    EDGE_CONFIG_ID: process.env.EDGE_CONFIG_ID,
    VERCEL_TOKEN: process.env.VERCEL_TOKEN,

    SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REFRESH_TOKEN: process.env.SPOTIFY_REFRESH_TOKEN,

    NEXT_PUBLIC_LOGO_DEV_TOKEN: process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,

    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    CRON_SECRET: process.env.CRON_SECRET,

    S3_BUCKET: process.env.S3_BUCKET,
    S3_ENDPOINT: process.env.S3_ENDPOINT,
    S3_REGION: process.env.S3_REGION,
    S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID,
    S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY,

    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

    SERVER_URL: process.env.SERVER_URL,

    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  },
  // CI builds and `vercel env`-less shells can set SKIP_ENV_VALIDATION=1. Never on production
  // Vercel deployments, so a missing CRON_SECRET or database URL cannot slip through.
  skipValidation:
    Boolean(process.env.SKIP_ENV_VALIDATION) && process.env.VERCEL_ENV !== 'production',
  emptyStringAsUndefined: true,
});
