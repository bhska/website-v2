'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useSyncExternalStore } from 'react';

// Whether the page is inside an iframe never changes while it is open, so nothing to subscribe to.
const subscribe = () => () => {};
const isFramed = () => window.self !== window.top;
// The server cannot tell, so it renders nothing and the bar appears after hydration.
const isFramedOnServer = () => true;

// Shown on every page while Next.js draft mode is on. /api/draft turns it on for the whole
// site when Live Preview opens, so afterwards the owner's own browser keeps showing drafts on
// every page until they leave it here (or close the browser: the cookie lasts the session).
//
// Hidden inside the Live Preview iframe, where the admin already says it is a preview and an
// exit link would only break the preview. Only mounted in draft mode (see the site layout).
// Exit returns to this URL, query included (a slugless draft work is `/work?project=...`);
// /api/draft/disable sends the owner to the list instead when this entry is not published.
// Uses search params, so the layout renders it inside a Suspense boundary.
export const PreviewBar = () => {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const current = query ? `${pathname}?${query}` : pathname;
  const framed = useSyncExternalStore(subscribe, isFramed, isFramedOnServer);
  if (framed) return null;

  return (
    <>
      {/* Keeps the end of the page, the footer, clear of the fixed bar. */}
      <div aria-hidden className="h-11 shrink-0" />
      <div
        role="status"
        className="bg-foreground text-background fixed inset-x-0 bottom-0 z-50 flex min-h-11 items-center justify-center gap-x-3 px-4 pb-[env(safe-area-inset-bottom)] font-mono text-xs sm:text-sm"
      >
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-amber-400" />
          Preview mode: showing drafts
        </span>
        <span aria-hidden>·</span>
        {/* A full page load, not a client navigation: the route clears the draft mode cookie. */}
        <a
          href={`/api/draft/disable?path=${encodeURIComponent(current)}`}
          className="underline underline-offset-4 hover:no-underline"
        >
          Exit preview
        </a>
      </div>
    </>
  );
};
