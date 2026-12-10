import { enabledOAuthProviders } from '@/lib/payload/oauth';

// Rendered under the admin login form (`admin.components.afterLogin`). Plain links on purpose:
// the authorize endpoint answers with a redirect to the provider, so it needs a full
// document navigation, not client-side routing.
export const OAuthButtons = () => {
  const providers = enabledOAuthProviders();
  if (providers.length === 0) return null;

  return (
    <div className="oauth-buttons">
      <span className="oauth-buttons__divider">or</span>
      {providers.map((provider) => (
        <a
          key={provider.id}
          className="oauth-buttons__link"
          href={`/api/users/oauth/${provider.id}/authorize`}
        >
          Sign in with {provider.label}
        </a>
      ))}
    </div>
  );
};
