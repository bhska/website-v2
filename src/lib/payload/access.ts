import type { Access } from 'payload';

// Single editor: anyone who can log in is the owner. Public registration is disabled in
// `Users`, so a session always means an owner.
export const isLoggedIn: Access = ({ req }) => Boolean(req.user);

export const isPublic: Access = () => true;

// Visitors see published entries only; the owner also sees drafts (live preview, admin API).
export const publishedOrLoggedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } };
