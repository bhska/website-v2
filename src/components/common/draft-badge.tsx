import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Marks a Post or Work that has never been published. Only drafts carry `draft: true`, and
// only in draft mode (Live Preview, or the owner's browser after it), so visitors never see it.
export const DraftBadge = ({ className }: { className?: string }) => (
  <Badge
    variant="outline"
    className={cn('border-amber-500/60 bg-amber-100 font-mono text-amber-900', className)}
  >
    Draft
  </Badge>
);
