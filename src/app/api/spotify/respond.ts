import { NextResponse } from 'next/server';

// JSON for a Spotify route. The helpers in `@/lib/spotify` throw when Spotify or the token
// request fails, which becomes a 502 here, so the page can tell an outage from "nothing playing".
export const spotifyResponse = async <T>(load: () => Promise<T>) => {
  try {
    return NextResponse.json(await load());
  } catch (error) {
    // Next's own signal that the route cannot be static must reach Next.
    if ((error as { digest?: string } | null)?.digest === 'DYNAMIC_SERVER_USAGE') throw error;
    return NextResponse.json({ error: 'spotify_unavailable' }, { status: 502 });
  }
};
