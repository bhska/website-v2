import type { LivePreviewConfig } from 'payload';
import { getServerURL } from '@/lib/payload/server-url';

// Live preview iframes the public page. Until the pages read from Payload (phase 3) they
// show published content only; the iframe is wired and ready for drafts.
export const livePreviewBreakpoints: NonNullable<LivePreviewConfig['breakpoints']> = [
  { name: 'mobile', label: 'Mobile', width: 375, height: 667 },
  { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
];

export const previewURL = (path: string) => `${getServerURL()}${path}`;
