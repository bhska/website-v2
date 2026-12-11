'use client';

import { ImageOff } from 'lucide-react';
import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import type { MediaRef } from '@/lib/content/types';
import { cn } from '@/lib/utils';

type CmsImageProps = Omit<ImageProps, 'src' | 'alt' | 'width' | 'height'> & {
  media: MediaRef;
  // Overrides `media.alt` where a page words the alt text differently from the media record.
  alt?: string;
  width?: ImageProps['width'];
  height?: ImageProps['height'];
};

// Used when a media record has no stored dimensions, so next/image never throws.
const FALLBACK_WIDTH = 1200;
const FALLBACK_HEIGHT = 800;

// `next/image` for content images. Takes src and alt from the media record, and its
// dimensions unless the caller passes its own. `fill` images get no dimensions, as next/image requires.
// A file that fails to load becomes a muted tile with an icon, never a broken-image glyph.
export const CmsImage = ({ media, alt, width, height, className, ...props }: CmsImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedWidth = width ?? media.width ?? FALLBACK_WIDTH;
  const resolvedHeight = height ?? media.height ?? FALLBACK_HEIGHT;

  if (failedSrc === media.src) {
    return (
      <div
        role="img"
        aria-label={alt ?? media.alt}
        className={cn(
          'bg-muted text-muted-foreground flex items-center justify-center',
          props.fill ? 'absolute inset-0' : 'h-auto w-full',
          className,
        )}
        style={
          props.fill
            ? undefined
            : { aspectRatio: `${Number(resolvedWidth)} / ${Number(resolvedHeight)}` }
        }
      >
        <ImageOff className="size-6" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={media.src}
      alt={alt ?? media.alt}
      width={props.fill ? undefined : resolvedWidth}
      height={props.fill ? undefined : resolvedHeight}
      className={className}
      {...props}
      onError={(event) => {
        setFailedSrc(media.src);
        props.onError?.(event);
      }}
    />
  );
};
