import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { safeRedirectPath } from '@/lib/payload/preview';

// Leaves draft mode and goes back to a public page (default: home).
export const GET = async (request: NextRequest) => {
  (await draftMode()).disable();
  redirect(safeRedirectPath(request.nextUrl.searchParams.get('path')) ?? '/');
};
