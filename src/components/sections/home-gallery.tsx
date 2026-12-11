'use client';

import { GALLERY_LABEL_MAX } from '@/lib/limits';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CmsImage } from '@/components/common/cms-image';
import { Section } from '@/components/common/section';
import type { GalleryItem } from '@/lib/content/types';
import { ViewAnimation } from '@/providers/view-animation';
import { cn } from '@/lib/utils';

const Gallery = dynamic(() => import('@/components/animations/gallery'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-neutral-100">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
    </div>
  ),
});

type HomeGalleryProps = {
  items: GalleryItem[];
};

const MAX_GALLERY_ITEMS = 12;

// Cut by code point, so an emoji at the cut is never split into a lone surrogate.
const clampLabel = (label: string) => {
  const characters = Array.from(label);
  if (characters.length <= GALLERY_LABEL_MAX) return label;
  return `${characters
    .slice(0, GALLERY_LABEL_MAX - 1)
    .join('')
    .trimEnd()}…`;
};
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const HomeGallery = ({ items }: HomeGalleryProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  // null until the client has read the media query, so the server HTML and the
  // first client render match.
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  // The WebGL gallery takes plain `{ image, text }` pairs. It draws only the short label, cut
  // to the schema limit so older, longer labels cannot run wide, and only the first few items:
  // each one becomes a GPU texture, doubled for the endless loop.
  const galleryItems = useMemo(
    () =>
      items.slice(0, MAX_GALLERY_ITEMS).map((item) => ({
        image: item.image.src,
        text: clampLabel(item.label),
      })),
    [items],
  );

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    setReducedMotion(query.matches);

    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Mount the WebGL gallery only once its container is about to scroll into view.
  useEffect(() => {
    const container = containerRef.current;
    if (reducedMotion !== false || inView || !container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, [reducedMotion, inView]);

  return (
    <div className="relative">
      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.08}
        viewport={{ once: true }}
      >
        <Section
          className={cn(
            // Layout comes from the media query in CSS, so the server HTML already
            // has the right height and nothing shifts once JS reads the preference.
            'relative flex h-[50svh] flex-col items-center gap-4 pt-6 motion-reduce:h-auto motion-reduce:pb-6',
          )}
        >
          <span className="prose text-muted-foreground px-4 text-center text-sm">
            A curated visual anthology capturing fragments and chronicles of my technological
            odyssey.
          </span>
          <Link
            href="/gallery"
            className="text-muted-foreground z-[100] cursor-pointer font-mono text-sm transition-colors duration-150 hover:text-black hover:underline"
          >
            Show More
          </Link>

          <ul className="hidden w-full grid-cols-2 gap-2 px-4 motion-reduce:grid sm:grid-cols-3 md:grid-cols-5">
            {items.map((item) => (
              <li key={item.slug} className="relative aspect-[4/3] overflow-hidden">
                <CmsImage
                  media={item.image}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
          <div
            ref={containerRef}
            className="absolute bottom-0 left-0 z-10 h-5/6 w-full motion-reduce:hidden md:h-5/6"
          >
            {inView && (
              <Gallery
                items={galleryItems}
                bend={2}
                textColor="#333"
                borderRadius={0.05}
                className="h-full w-full"
              />
            )}
          </div>
        </Section>
      </ViewAnimation>
    </div>
  );
};
