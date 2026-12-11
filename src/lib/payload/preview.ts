import type { LivePreviewConfig } from 'payload';
import { getServerURL } from '@/lib/payload/server-url';

// Live preview iframes the public page. The URL goes through /api/draft, which checks the
// admin session, turns on Next.js draft mode and redirects to the page, so the page shows the
// unsaved draft. Pages in draft mode refresh themselves when the editor saves or autosaves
// (src/components/common/live-preview-refresh.tsx).
export const livePreviewBreakpoints: NonNullable<LivePreviewConfig['breakpoints']> = [
  { name: 'mobile', label: 'Mobile', width: 375, height: 667 },
  { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
];

// Browsers strip tab, CR and LF from a URL before parsing it, so `/\t/evil.com` would become
// `//evil.com`. Any control character is refused, and a backslash, which browsers read as `/`.
const UNSAFE_PATH_CHARACTER = /[\p{Cc}\\]/u;

/** A same-site path (`/blog/x?y=1`), or null. Rejects `//host`, absolute URLs and control characters. */
export const safeRedirectPath = (path: string | null | undefined): string | null =>
  path?.startsWith('/') && !path.startsWith('//') && !UNSAFE_PATH_CHARACTER.test(path)
    ? path
    : null;

export const previewURL = (path: string) =>
  `${getServerURL()}/api/draft?path=${encodeURIComponent(path)}`;
