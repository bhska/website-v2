import type { Plugin } from 'payload';
import { OAuth2Plugin } from 'payload-oauth2';
import { env } from '@/lib/env';
import { getServerURL } from '@/lib/payload/server-url';

// Admin sign-in with GitHub and Google through payload-oauth2.
//
// Rules, enforced here and in the plugin options below:
// - A provider is on only when both of its env vars are set, so builds work before they are.
// - OAuth never creates users (`onUserNotFoundBehavior: 'error'`): the person must already
//   exist in `users`, and the provider's verified email must match theirs.
// - The verified email must also be in ADMIN_EMAILS (comma-separated), so a stray user row
//   can never be signed into through a provider.

export type OAuthProviderId = 'github' | 'google';

export type OAuthProvider = {
  id: OAuthProviderId;
  label: string;
  enabled: boolean;
};

const adminEmails = (): string[] =>
  (env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

// Preview deployments get a new hostname per build, which can never match the callback URL
// registered with GitHub or Google, so sign-in with a provider is off there.
const isPreview = process.env.VERCEL_ENV === 'preview';

export const oauthProviders: OAuthProvider[] = [
  {
    id: 'github',
    label: 'GitHub',
    enabled: !isPreview && Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
  },
  {
    id: 'google',
    label: 'Google',
    enabled: !isPreview && Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  },
];

export const enabledOAuthProviders = () => oauthProviders.filter((provider) => provider.enabled);

// Returns the email to sign in as, or throws. A throw ends in the failure redirect.
const requireAllowedEmail = (candidates: string[]): string => {
  const allowed = new Set(adminEmails());
  const match = candidates.map((email) => email.toLowerCase()).find((email) => allowed.has(email));
  if (!match) throw new Error('No verified email on this account is in ADMIN_EMAILS');
  return match;
};

const fetchJson = async <T>(
  url: string,
  accessToken: string,
  headers: HeadersInit = {},
): Promise<T> => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json', ...headers },
  });
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);
  return (await response.json()) as T;
};

const getGitHubUserInfo = async (accessToken: string) => {
  // /user/emails lists every address with its verification state. `user.email` on /user is
  // the public profile email, which can be unverified, so it is never used.
  const emails = await fetchJson<Array<{ email: string; verified: boolean }>>(
    'https://api.github.com/user/emails',
    accessToken,
    { 'User-Agent': 'bhsk.dev-cms', 'X-GitHub-Api-Version': '2022-11-28' },
  );
  return {
    email: requireAllowedEmail(
      emails.filter((entry) => entry.verified).map((entry) => entry.email),
    ),
  };
};

const getGoogleUserInfo = async (accessToken: string) => {
  const profile = await fetchJson<{ email?: string; email_verified?: boolean }>(
    'https://openidconnect.googleapis.com/v1/userinfo',
    accessToken,
  );
  if (!profile.email || profile.email_verified !== true) {
    throw new Error('Google account has no verified email');
  }
  return { email: requireAllowedEmail([profile.email]) };
};

const shared = () => {
  const serverURL = getServerURL();
  return {
    serverURL,
    authCollection: 'users',
    useEmailAsIdentity: true,
    onUserNotFoundBehavior: 'error' as const,
    successRedirect: () => `${serverURL}/admin`,
    failureRedirect: (
      req: { payload: { logger: { warn: (...args: any[]) => void } } },
      error?: unknown,
    ) => {
      req.payload.logger.warn({ err: error, msg: 'Admin OAuth sign-in refused' });
      return `${serverURL}/admin/login?error=oauth`;
    },
  };
};

// Callback URLs registered with each provider:
//   {serverURL}/api/users/oauth/github/callback
//   {serverURL}/api/users/oauth/google/callback
export const oauthPlugins = (): Plugin[] => [
  OAuth2Plugin({
    ...shared(),
    enabled: oauthProviders[0].enabled,
    strategyName: 'github',
    authorizePath: '/oauth/github/authorize',
    callbackPath: '/oauth/github/callback',
    clientId: env.GITHUB_CLIENT_ID ?? '',
    clientSecret: env.GITHUB_CLIENT_SECRET ?? '',
    providerAuthorizationUrl: 'https://github.com/login/oauth/authorize',
    tokenEndpoint: 'https://github.com/login/oauth/access_token',
    scopes: ['read:user', 'user:email'],
    getUserInfo: getGitHubUserInfo,
  }),
  OAuth2Plugin({
    ...shared(),
    enabled: oauthProviders[1].enabled,
    strategyName: 'google',
    authorizePath: '/oauth/google/authorize',
    callbackPath: '/oauth/google/callback',
    clientId: env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: env.GOOGLE_CLIENT_SECRET ?? '',
    providerAuthorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
    scopes: ['openid', 'email', 'profile'],
    prompt: 'select_account',
    getUserInfo: getGoogleUserInfo,
  }),
];
