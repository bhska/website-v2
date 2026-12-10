// Vercel and local build entry point (`bun run build`): apply pending Payload migrations to
// the database, then build the site. A failed migration fails the build, so a deploy never
// goes live against an out-of-date schema.
//
// Preview deployments skip the migration because they share the production database
// (the Neon variables are the same on every Vercel environment). Run `bun run migrate`
// by hand if a preview needs a new schema.
import { execSync } from 'node:child_process';

const run = (command: string) => execSync(command, { stdio: 'inherit' });

if (process.env.VERCEL_ENV === 'preview') {
  console.log('Preview build: skipping `payload migrate` (shared production database).');
} else {
  run('bun run migrate');
}

run('next build --turbopack');
