import { type NextRequest, NextResponse } from 'next/server';
import { isRemoteImageHost } from '@/lib/image-hosts';

const parseAllowedUrl = (value: string): URL | null => {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const isAllowed =
    url.protocol === 'https:' &&
    url.port === '' &&
    !url.username &&
    !url.password &&
    isRemoteImageHost(url.hostname);

  return isAllowed ? url : null;
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');

  if (!rawUrl) {
    return new NextResponse('Missing url parameter', { status: 400 });
  }

  const url = parseAllowedUrl(rawUrl);

  if (!url) {
    return new NextResponse('URL is not allowed', { status: 400 });
  }

  try {
    // Never follow redirects: an allowed host must not bounce us to another one.
    const response = await fetch(url, { redirect: 'error' });

    if (!response.ok) {
      return new NextResponse(`Failed to fetch image: ${response.statusText}`, {
        status: response.status,
      });
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const arrayBuffer = await response.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Error fetching image:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
