import { getPlaylists } from '@/lib/spotify';
import { spotifyResponse } from '../respond';

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  return spotifyResponse(() => getPlaylists(6));
}
