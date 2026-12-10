---
status: accepted, implemented in phase 2 (Payload embedded at /admin; the site still reads local content until phase 3)
---

# Payload CMS embedded in the Next.js app, data in Neon Postgres

Content moves out of the codebase into Payload 3, running inside the same Next.js app and Vercel deployment (admin at `/admin`), with data in a Neon Postgres database from the Vercel Marketplace. We chose it over Sanity (content lives on a vendor's servers) and Keystatic (git-based, every save needs a 1–2 minute redeploy) because the owner wanted content to be dynamic, published instantly, and owned by them, in one deployment.

## Consequences

- Schema changes need `payload migrate` on deploy, and the database needs its own backup: Neon's free tier only restores 6 hours back, so a daily `pg_dump` to R2 runs from GitHub Actions.
- Scheduled Publish runs from a Vercel cron, which on the Hobby plan fires at most once a day (±59 min). Precise scheduling would need Vercel Pro.

## Implementation notes (phase 2)

- Payload runs in the same Next.js app: `src/app/(payload)` holds the admin (`/admin`) and the REST/GraphQL API (`/api`), and the public site lives in `src/app/(site)`. They are two root layouts, so `src/app/global-not-found.tsx` (behind `experimental.globalNotFound`) renders the site's 404.
- Deployed environments change the schema only through migrations in `src/migrations`. `bun run build` runs `payload migrate` before `next build` (skipped on preview deployments, which share the production database). The dev server does not push the schema either, unless `PAYLOAD_DB_PUSH=true` is set explicitly, which is meant for a throwaway database only.
- Admin sign-in is a password or GitHub/Google through `payload-oauth2`. OAuth only signs in an existing user whose verified email is in `ADMIN_EMAILS`; nobody can register from the admin, and `scripts/seed-admin.ts` creates the first user.
- Scheduled Publish is a Payload job run by `GET /api/payload-jobs/run`, called by the daily cron in `vercel.json`. The endpoint accepts either `Authorization: Bearer <CRON_SECRET>` (what Vercel Cron sends; a missing or empty secret never matches) or a logged-in owner session.
