'use client';

import Link from 'next/link';
import { CmsImage } from '@/components/common/cms-image';
import { DraftBadge } from '@/components/common/draft-badge';
import { Section } from '@/components/common/section';
import type { MediaRef, Work } from '@/lib/content/types';
import { ViewAnimation } from '@/providers/view-animation';
import { cn } from '@/lib/utils';
import { useState } from 'react';

// Each cover tracks its own load, so one slow or failed image doesn't hold the others.
function WorkCover({ media, title }: { media: MediaRef; title: string }) {
  const [loading, setLoading] = useState(true);

  return (
    <div className="relative h-full w-full">
      <CmsImage
        media={media}
        alt={title}
        fill
        className="can-hover:grayscale can-hover:group-hover:grayscale-0 object-cover object-top transition-[transform,filter,opacity] duration-300 ease-out group-hover:scale-103"
        style={{ opacity: loading ? 0 : 1 }}
        sizes="(max-width: 768px) 100vw, 33vw"
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
      />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-200">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-300 border-t-neutral-600" />
        </div>
      )}
    </div>
  );
}

// A draft work in Live Preview may have no slug yet, so no page of its own: open it in the work
// list instead, which matches `?project=` against the title too.
const workHref = (work: Work) =>
  work.slug ? `/work/${work.slug}` : `/work?project=${encodeURIComponent(work.title)}`;

type HighlightedWorksViewProps = {
  works: Work[];
  className?: string;
  showLink?: boolean;
};

export function HighlightedWorksView({
  works: highlightedWorks,
  className,
  showLink = true,
}: HighlightedWorksViewProps) {
  return (
    <Section className={cn('px-6 py-12 md:px-8', className)}>
      <div className="flex flex-col gap-8">
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between px-1"
        >
          <div className="space-y-1">
            <h2 className="font-mono text-3xl font-medium text-balance">Highlighted Work</h2>
            <p className="text-muted-foreground max-w-[600px] text-sm text-pretty">
              Selected projects showcasing my expertise in building digital experiences.
            </p>
          </div>
          {showLink && (
            <Link
              href="/work"
              className="text-muted-foreground hover:text-foreground hidden font-mono text-sm underline-offset-4 transition-colors hover:underline sm:block"
            >
              View all works
            </Link>
          )}
        </ViewAnimation>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {highlightedWorks.map((work, index) => (
            <ViewAnimation
              key={work.slug || work.title}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              delay={Math.min(index, 5) * 0.05}
              className="group flex cursor-pointer flex-col gap-3"
            >
              <Link href={workHref(work)} className="block space-y-3">
                <div className="bg-muted relative aspect-video overflow-hidden border">
                  {work.images[0] ? (
                    <WorkCover media={work.images[0]} title={work.title} />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center px-4">
                      <p className="text-center text-sm text-neutral-500">
                        No photos added yet. Due to NDA or will be updated periodically.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-4 px-1">
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    {work.draft && <DraftBadge />}
                    <h3 className="line-clamp-2 min-w-0 font-mono text-lg leading-tight font-medium break-words decoration-1 underline-offset-4 group-hover:underline">
                      {work.title}
                    </h3>
                  </div>
                  <div className="text-muted-foreground pt-1 font-mono text-xs whitespace-nowrap tabular-nums">
                    {work.year}
                  </div>
                </div>
              </Link>
            </ViewAnimation>
          ))}
        </div>

        {showLink && (
          <div className="mt-4 flex justify-center sm:hidden">
            <Link
              href="/work"
              className="text-muted-foreground hover:text-foreground font-mono text-sm underline-offset-4 transition-colors hover:underline"
            >
              View all works
            </Link>
          </div>
        )}
      </div>
    </Section>
  );
}
