'use client';

import { Section } from '@/components/common/section';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ViewAnimation } from '@/providers/view-animation';
import { CmsImage } from '@/components/common/cms-image';
import type { MediaRef } from '@/lib/content/types';

export interface ExpItemProps {
  status: string[];
  period: string;
  position?: 'normal' | 'reverse';
  title: string;
  description: React.ReactNode;
  image: MediaRef;
  link?: string;
  role: string;
}

export default function ExpItem({
  status,
  period,
  position = 'normal',
  title,
  description,
  image,
  role,
  link,
}: ExpItemProps) {
  return (
    <Section className="grid items-start border-none lg:grid-cols-2">
      {/* Stacked (below lg) the organisation always comes first, then its description. */}
      <div className={cn('order-last', position === 'normal' ? 'lg:order-last' : 'lg:order-first')}>
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.04}
          viewport={{ once: true }}
          className={cn('flex h-full flex-col items-start justify-between gap-4 p-6', 'sm:p-8')}
        >
          <div className="flex flex-col gap-2">
            <div className="prose [&_a]:no-underline">{description}</div>
          </div>
        </ViewAnimation>
      </div>
      <div
        className={cn(
          'bg-dashed order-first size-full p-8 pb-0',
          position === 'normal' ? 'lg:order-first' : 'lg:order-last',
        )}
      >
        <ViewAnimation
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          delay={0.06}
          viewport={{ once: true }}
          className="size-full"
        >
          <div className="sticky top-24 flex flex-col gap-4 pb-8 md:flex-row md:items-center">
            <div className="relative size-24 shrink-0">
              <CmsImage media={image} fill sizes="96px" className="object-contain" />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xl font-medium break-words">
                {link ? (
                  <a
                    href={link}
                    className="cursor-pointer hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${title} website`}
                  >
                    {title}
                  </a>
                ) : (
                  title
                )}
              </span>
              <span className="text-muted-foreground text-sm">{role}</span>
              <span className="text-muted-foreground text-xs">{period}</span>

              <div className="text-muted-foreground flex flex-wrap gap-2">
                {status.map((item) => (
                  <Badge key={item} className="bg-foreground border capitalize">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </ViewAnimation>
      </div>
    </Section>
  );
}
