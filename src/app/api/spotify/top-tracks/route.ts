import { getTopTracks } from '@/lib/spotify';
import { spotifyResponse } from '../respond';

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  return spotifyResponse(() => getTopTracks(10, 'short_term'));
}
