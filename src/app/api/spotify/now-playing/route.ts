import { getNowPlaying } from '@/lib/spotify';
import { spotifyResponse } from '../respond';

export const revalidate = 30; // Revalidate every 30 seconds

export async function GET() {
  return spotifyResponse(async () => (await getNowPlaying()) ?? { isPlaying: false });
}
