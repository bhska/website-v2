'use client';

import dynamic from 'next/dynamic';
import { CmsImage } from '@/components/common/cms-image';
import type { GalleryItem } from '@/lib/content/types';

const SpotlightCard = dynamic(() => import('@/components/animations/spotlight-card'), {
  ssr: false,
  loading: () => <div className="h-48 w-full animate-pulse bg-neutral-200" />,
});

type GalleryViewProps = {
  items: GalleryItem[];
};

export const GalleryView = ({ items }: GalleryViewProps) => (
  <div className="columns-1 gap-0 p-4 md:columns-2">
    {items.map((item) => (
      <SpotlightCard
        key={item.slug}
        className="group break-inside-avoid"
        spotlightColor="rgba(0, 0, 0, 0.2)"
      >
        <div className="can-hover:grayscale can-hover:hover:grayscale-0 relative flex flex-col transition-[transform,filter] duration-150 ease-out group-hover:scale-101">
          <CmsImage
            media={item.image}
            sizes="(max-width: 768px) 100vw, 50vw"
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
          {/* Without a long caption, the short label sits over the photo. */}
          {!item.caption && (
            <div className="absolute top-0 right-0 bottom-0 left-0 z-50 flex items-end bg-black/20 p-4 transition-colors duration-150 group-hover:bg-black/0">
              <p className="text-sm break-words text-white italic">{item.label}</p>
            </div>
          )}
        </div>
        {/* The long caption in full, under the photo, so it can run to any length. */}
        {item.caption && (
          <p className="bg-background p-4 text-sm break-words whitespace-pre-line">
            {item.caption}
          </p>
        )}
      </SpotlightCard>
    ))}
  </div>
);
