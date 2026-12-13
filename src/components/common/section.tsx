import { PlusIcon } from 'lucide-react';

import { ViewAnimation } from '@/providers/view-animation';

import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type SectionProps = HTMLAttributes<HTMLDivElement> & {
  showTopCross?: boolean;
};

// The corner crosses sit 12px outside the container. They show from 67rem (1072px), where the
// 64rem container plus both crosses and a scrollbar fit; below that the container fills the
// viewport and they would be cut in half at its edges (and widen the page by 12px).
export const Cross = () => (
  <div className="relative h-6 w-6">
    <div className="bg-background absolute left-3 h-6 w-px" />
    <div className="bg-background absolute right-3 h-6 w-px" />
    <div className="bg-background absolute top-3 h-px w-6" />
    <div className="bg-background absolute bottom-3 h-px w-6" />

    <ViewAnimation
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <PlusIcon size={20} className="text-connection" />
    </ViewAnimation>
  </div>
);

export const Section = ({ children, className, showTopCross, ...props }: SectionProps) => (
  <section {...props}>
    <div className="relative container mx-auto max-w-5xl">
      <div className={cn('sm:border-x', className)}>{children}</div>

      {showTopCross && (
        <>
          <div className="absolute -top-3 -left-3 z-10 hidden h-6 min-[67rem]:block">
            <Cross />
          </div>
          <div className="absolute -top-3 -right-3 z-10 hidden h-6 min-[67rem]:block">
            <Cross />
          </div>
        </>
      )}

      <div className="absolute -bottom-3 -left-3 z-10 hidden h-6 min-[67rem]:block">
        <Cross />
      </div>
      <div className="absolute -right-3 -bottom-3 z-10 hidden h-6 min-[67rem]:block">
        <Cross />
      </div>
    </div>
  </section>
);
