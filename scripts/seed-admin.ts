// Creates the first admin user from ADMIN_EMAIL and ADMIN_PASSWORD, only if no users exist.
//
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' bun run seed:admin
//
// Run it once per database. Registration is closed in the admin (see src/collections/Users.ts),
// so this script is the only way to create the first user. Never commit credentials.
import { getPayload } from 'payload';
import config from '@payload-config';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD, for example in .env.local or the shell.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters.');
  process.exit(1);
}

const payload = await getPayload({ config });

try {
  const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true });
  if (totalDocs > 0) {
    console.log(`Skipped: ${totalDocs} user(s) already exist.`);
  } else {
    await payload.create({
      collection: 'users',
      data: { email, password },
      // `allowFirstUser` lets this call past the anonymous-signup guard in Users.
      context: { allowFirstUser: true, disableRevalidate: true },
      overrideAccess: true,
    });
    console.log(`Created the first admin user: ${email}`);
  }
} finally {
  await payload.destroy();
}
process.exit(0);
