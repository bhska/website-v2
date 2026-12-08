import Image, { type ImageProps } from 'next/image';
import type { MediaRef } from '@/lib/content/types';

type CmsImageProps = Omit<ImageProps, 'src' | 'alt' | 'width' | 'height'> & {
  media: MediaRef;
  // Overrides `media.alt` where a page words the alt text differently from the media record.
  alt?: string;
  width?: ImageProps['width'];
  height?: ImageProps['height'];
};

// `next/image` for content images. Takes src and alt from the media record, and its
// dimensions unless the caller passes its own.
export const CmsImage = ({ media, alt, width, height, ...props }: CmsImageProps) => (
  <Image
    src={media.src}
    alt={alt ?? media.alt}
    width={width ?? media.width}
    height={height ?? media.height}
    {...props}
  />
);
