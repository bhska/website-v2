---
status: accepted (planned for migration phase 2)
---

# Payload CMS embedded in the Next.js app, data in Neon Postgres

Content moves out of the codebase into Payload 3, running inside the same Next.js app and Vercel deployment (admin at `/admin`), with data in a Neon Postgres database from the Vercel Marketplace. We chose it over Sanity (content lives on a vendor's servers) and Keystatic (git-based, every save needs a 1–2 minute redeploy) because the owner wanted content to be dynamic, published instantly, and owned by them, in one deployment.

## Consequences

- Schema changes need `payload migrate` on deploy, and the database needs its own backup: Neon's free tier only restores 6 hours back, so a daily `pg_dump` to R2 runs from GitHub Actions.
- Scheduled Publish runs from a Vercel cron, which on the Hobby plan fires at most once a day (±59 min). Precise scheduling would need Vercel Pro.
