import { Forbidden } from 'payload';
import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload';
import { isLoggedIn } from '@/lib/payload/access';
import { getServerURL } from '@/lib/payload/server-url';

// Nobody can create a user without being logged in, including through Payload's
// `create-first-user` screen (`POST /api/users/first-register`), which would otherwise make
// the first visitor to an empty database the admin. The only way in is scripts/seed-admin.ts,
// which sets `context.allowFirstUser` on its Local API call. A request cannot set context.
const blockAnonymousSignup: CollectionBeforeValidateHook = ({ operation, req, context }) => {
  if (operation === 'create' && !req.user && !context.allowFirstUser) {
    throw new Forbidden(req.t);
  }
};

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'updatedAt'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 12,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    useSessions: true,
    cookies: {
      sameSite: 'Lax',
      secure: getServerURL().startsWith('https://'),
    },
  },
  access: {
    create: isLoggedIn,
    read: isLoggedIn,
    update: isLoggedIn,
    // An owner cannot delete their own account and lock everyone out.
    delete: ({ req, id }) => Boolean(req.user) && String(req.user?.id) !== String(id),
    unlock: isLoggedIn,
  },
  hooks: { beforeValidate: [blockAnonymousSignup] },
  fields: [
    { name: 'name', type: 'text', maxLength: 120 },
    // Written by the OAuth plugin (payload-oauth2). Sign-in matches on email, so this stays empty.
    {
      name: 'sub',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, create: () => false, update: () => false },
    },
  ],
};
