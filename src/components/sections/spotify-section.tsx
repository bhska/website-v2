'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type {
  SpotifyTrack,
  SpotifyPlaylist,
  SpotifyTopTrack,
  SpotifyRecentTrack,
  SpotifyArtist,
} from '@/lib/spotify';
import { Section } from '@/components/common/section';
import { ViewAnimation } from '@/providers/view-animation';

// Subtle playing indicator
const PlayingIndicator = () => (
  <div className="flex h-3 items-end gap-[2px]">
    <span
      className="w-[3px] origin-bottom animate-[soundbar_1s_ease-in-out_infinite] rounded-sm bg-[#1DB954] motion-reduce:animate-none"
      style={{ height: '100%' }}
    />
    <span
      className="w-[3px] origin-bottom animate-[soundbar_1s_ease-in-out_infinite] rounded-sm bg-[#1DB954] motion-reduce:animate-none"
      style={{ animationDelay: '0.2s', height: '100%' }}
    />
  </div>
);

// Spotify logo SVG
const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 168 168" fill="currentColor" aria-hidden="true">
    <path d="M83.996.277C37.747.277.253 37.77.253 84.019c0 46.251 37.494 83.741 83.743 83.741 46.254 0 83.744-37.49 83.744-83.741 0-46.246-37.49-83.738-83.744-83.742zm38.404 120.78a5.217 5.217 0 01-7.18 1.73c-19.662-12.01-44.414-14.73-73.564-8.07a5.222 5.222 0 01-6.249-3.93 5.213 5.213 0 013.926-6.25c31.9-7.291 59.263-4.15 81.337 9.34 2.46 1.51 3.24 4.72 1.73 7.18zm10.25-22.805c-1.89 3.075-5.91 4.045-8.98 2.155-22.51-13.839-56.823-17.846-83.448-9.764-3.453 1.043-7.1-.903-8.148-4.35a6.538 6.538 0 014.354-8.143c30.413-9.228 68.222-4.758 94.072 11.127 3.07 1.89 4.04 5.91 2.15 8.976zm.88-23.744c-26.99-16.031-71.52-17.505-97.289-9.684-4.138 1.255-8.514-1.081-9.768-5.219a7.835 7.835 0 015.221-9.771c29.581-8.98 78.756-7.245 109.83 11.202a7.823 7.823 0 012.74 10.733c-2.2 3.722-7.02 4.949-10.73 2.739z" />
  </svg>
);

// Horizontal scroll container
const ScrollRow = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3">
    <span className="text-muted-foreground px-6 text-xs md:px-10">{title}</span>
    <div className="scrollbar-hide flex gap-3 overflow-x-auto px-6 pb-2 md:px-10">{children}</div>
  </div>
);

// Placeholder row sized like a row of TrackCards, shown while the first fetch is in flight. It
// stands in for the first row only; the other rows appear only if they have data, so they cannot
// be reserved without leaving a gap when they do not.
const SkeletonRow = ({ title }: { title: string }) => (
  <ScrollRow title={title}>
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="flex w-28 shrink-0 flex-col gap-2">
        <div className="bg-muted aspect-square w-full animate-pulse rounded" />
        <div className="flex flex-col gap-1">
          <div className="bg-muted h-3 w-20 animate-pulse rounded" />
          <div className="bg-muted h-2.5 w-14 animate-pulse rounded" />
        </div>
      </div>
    ))}
  </ScrollRow>
);

// Track card component
const TrackCard = ({
  title,
  artist,
  imageUrl,
  url,
}: {
  title: string;
  artist: string;
  imageUrl: string;
  url: string;
}) => (
  <Link
    href={url}
    target="_blank"
    rel="noreferrer"
    className="group flex w-28 shrink-0 flex-col gap-2"
  >
    <div className="relative aspect-square w-full overflow-hidden rounded shadow-sm transition-shadow group-hover:shadow-md">
      {imageUrl ? (
        <Image src={imageUrl} alt={title} fill className="object-cover" sizes="112px" />
      ) : (
        <div className="bg-muted flex h-full w-full items-center justify-center">
          <SpotifyIcon className="size-8 text-[#1DB954]/20" />
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <span className="truncate text-xs font-medium" title={title}>
        {title}
      </span>
      <span className="text-muted-foreground truncate text-[10px]" title={artist}>
        {artist}
      </span>
    </div>
  </Link>
);

// Artist card component
const ArtistCard = ({
  name,
  imageUrl,
  url,
  genres,
}: {
  name: string;
  imageUrl: string;
  url: string;
  genres: string[];
}) => (
  <Link
    href={url}
    target="_blank"
    rel="noreferrer"
    className="group flex w-24 shrink-0 flex-col items-center gap-2"
  >
    <div className="relative size-20 overflow-hidden rounded-full shadow-sm transition-shadow group-hover:shadow-md">
      {imageUrl ? (
        <Image src={imageUrl} alt={name} fill className="object-cover" sizes="80px" />
      ) : (
        <div className="bg-muted flex h-full w-full items-center justify-center">
          <SpotifyIcon className="size-6 text-[#1DB954]/20" />
        </div>
      )}
    </div>
    <div className="flex flex-col items-center">
      <span className="max-w-full truncate text-xs font-medium" title={name}>
        {name}
      </span>
      {genres.length > 0 && (
        <span className="text-muted-foreground max-w-full truncate text-[10px]">{genres[0]}</span>
      )}
    </div>
  </Link>
);

// Playlist card component
const PlaylistCard = ({
  name,
  imageUrl,
  url,
  tracksCount,
}: {
  name: string;
  imageUrl: string;
  url: string;
  tracksCount: number;
}) => (
  <Link
    href={url}
    target="_blank"
    rel="noreferrer"
    className="group flex w-28 shrink-0 flex-col gap-2"
  >
    <div className="relative aspect-square w-full overflow-hidden rounded shadow-sm transition-shadow group-hover:shadow-md">
      {imageUrl ? (
        <Image src={imageUrl} alt={name} fill className="object-cover" sizes="112px" />
      ) : (
        <div className="bg-muted flex h-full w-full items-center justify-center">
          <SpotifyIcon className="size-8 text-[#1DB954]/20" />
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <span className="truncate text-xs font-medium" title={name}>
        {name}
      </span>
      <span className="text-muted-foreground truncate text-[10px]">{tracksCount} tracks</span>
    </div>
  </Link>
);

export const SpotifySection = () => {
  const [track, setTrack] = useState<SpotifyTrack | null>(null);
  const [topTracks, setTopTracks] = useState<SpotifyTopTrack[]>([]);
  const [recentTracks, setRecentTracks] = useState<SpotifyRecentTrack[]>([]);
  const [topArtists, setTopArtists] = useState<SpotifyArtist[]>([]);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [loading, setLoading] = useState(true);
  // The first fetch threw (network or server). Not the same as nothing playing.
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let unmounted = false;

    // Now-playing is the one row that shows the error, so it alone decides `failed`. One
    // request at a time: a poll that fires while the previous one is still running is
    // skipped, so a slow response is never overwritten by an older one or thrown away.
    let inFlight = false;
    const loadNowPlaying = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        // Time out before the next poll, so one stalled request cannot block every later one.
        const res = await fetch('/api/spotify/now-playing', {
          signal: AbortSignal.timeout(20_000),
        });
        // On failure, do not keep showing a track that may no longer be playing.
        const data = res.ok ? ((await res.json()) as SpotifyTrack) : null;
        if (unmounted) return;
        setFailed(!res.ok);
        setTrack(data?.title ? data : null);
      } catch {
        if (unmounted) return;
        setFailed(true);
        setTrack(null);
      } finally {
        inFlight = false;
      }
    };

    // The other rows fail quietly and independently: a bad response only hides its own row.
    const loadList = async <T,>(
      url: string,
      keep: (item: T) => unknown,
      set: (items: T[]) => void,
    ) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const data = (await res.json()) as T[];
        if (!unmounted) set(data.filter(keep));
      } catch {
        // Leave the row empty.
      }
    };

    Promise.allSettled([
      loadNowPlaying(),
      loadList<SpotifyTopTrack>('/api/spotify/top-tracks', (t) => t.albumImageUrl, setTopTracks),
      loadList<SpotifyRecentTrack>(
        '/api/spotify/recently-played',
        (t) => t.albumImageUrl,
        setRecentTracks,
      ),
      loadList<SpotifyArtist>('/api/spotify/top-artists', (a) => a.imageUrl, setTopArtists),
      loadList<SpotifyPlaylist>('/api/spotify/playlists', (p) => p.imageUrl, setPlaylists),
    ]).then(() => {
      if (!unmounted) setLoading(false);
    });

    // Poll now playing every 30 seconds
    const interval = setInterval(loadNowPlaying, 30000);

    return () => {
      unmounted = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <Section className="py-10 md:py-12">
      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.06}
        viewport={{ once: true }}
      >
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center gap-2 px-6 md:px-10">
            <SpotifyIcon className="size-4 text-[#1DB954]" />
            <span className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
              Spotify
            </span>
          </div>

          {/* Now Playing */}
          <div className="flex flex-col gap-3 px-6 md:px-10">
            {!failed && <span className="text-muted-foreground text-xs">Now Playing</span>}
            {loading ? (
              <div className="flex items-center gap-4">
                <div className="bg-muted size-16 animate-pulse rounded" />
                <div className="flex flex-col gap-1.5">
                  <div className="bg-muted h-4 w-32 animate-pulse rounded" />
                  <div className="bg-muted h-3 w-24 animate-pulse rounded" />
                </div>
              </div>
            ) : track ? (
              <Link
                href={track.songUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded shadow-sm transition-shadow group-hover:shadow-md">
                  {track.albumImageUrl ? (
                    <Image
                      src={track.albumImageUrl}
                      alt={track.album}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="bg-muted flex h-full w-full items-center justify-center">
                      <SpotifyIcon className="size-8 text-[#1DB954]/20" />
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 truncate text-sm font-medium" title={track.title}>
                      {track.title}
                    </span>
                    {track.isPlaying && (
                      <span className="shrink-0">
                        <PlayingIndicator />
                      </span>
                    )}
                  </div>
                  <span className="text-muted-foreground truncate text-xs" title={track.artist}>
                    {track.artist}
                  </span>
                  <span
                    className="text-muted-foreground/60 truncate text-[10px]"
                    title={track.album}
                  >
                    {track.album}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-4">
                <div className="bg-muted/50 flex size-16 shrink-0 items-center justify-center rounded">
                  <SpotifyIcon className="size-8 text-[#1DB954]/20" />
                </div>
                {failed ? (
                  // Only the now-playing request failed; the other rows may still have data.
                  // Explain why this row is empty instead of showing a bare error.
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">
                      Now playing is unavailable right now
                    </span>
                    <span className="text-muted-foreground text-xs">
                      It will show up here again soon.
                    </span>
                  </div>
                ) : (
                  <span className="text-muted-foreground text-xs">Not playing</span>
                )}
              </div>
            )}
          </div>

          {loading && <SkeletonRow title="Top Tracks" />}

          {/* Top Tracks */}
          {topTracks.length > 0 && (
            <ScrollRow title="Top Tracks">
              {topTracks.map((t) => (
                <TrackCard
                  key={t.id}
                  title={t.title}
                  artist={t.artist}
                  imageUrl={t.albumImageUrl}
                  url={t.songUrl}
                />
              ))}
            </ScrollRow>
          )}

          {/* Recently Played */}
          {recentTracks.length > 0 && (
            <ScrollRow title="Recently Played">
              {recentTracks.map((t, idx) => (
                <TrackCard
                  // biome-ignore lint/suspicious/noArrayIndexKey: the same track can repeat in history
                  key={`${t.id}-${idx}`}
                  title={t.title}
                  artist={t.artist}
                  imageUrl={t.albumImageUrl}
                  url={t.songUrl}
                />
              ))}
            </ScrollRow>
          )}

          {/* Top Artists */}
          {topArtists.length > 0 && (
            <ScrollRow title="Top Artists">
              {topArtists.map((a) => (
                <ArtistCard
                  key={a.id}
                  name={a.name}
                  imageUrl={a.imageUrl}
                  url={a.url}
                  genres={a.genres}
                />
              ))}
            </ScrollRow>
          )}

          {/* Playlists */}
          {playlists.length > 0 && (
            <ScrollRow title="My Playlists">
              {playlists.map((p) => (
                <PlaylistCard
                  key={p.id}
                  name={p.name}
                  imageUrl={p.imageUrl}
                  url={p.url}
                  tracksCount={p.tracksCount}
                />
              ))}
            </ScrollRow>
          )}
        </div>
      </ViewAnimation>
    </Section>
  );
};
