import { getRecentlyPlayed } from '@/lib/spotify';
import { spotifyResponse } from '../respond';

export const revalidate = 300; // Revalidate every 5 minutes

export async function GET() {
  return spotifyResponse(() => getRecentlyPlayed(10));
}
