'use client';

import { useRouter } from 'next/navigation';
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react';

// Re-renders the server components of the page in the Live Preview iframe when the editor
// saves or autosaves. Only mounted in draft mode (see the site layout), so the public pages
// stay static.
export const LivePreviewRefresh = ({ serverURL }: { serverURL: string }) => {
  const router = useRouter();
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />;
};
