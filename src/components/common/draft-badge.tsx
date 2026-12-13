import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Marks a Post or Work with no published version, which visitors cannot see. Only such entries
// carry `draft: true`, and only in draft mode (Live Preview, or the owner's browser after it),
// so visitors never see the badge.
export const DraftBadge = ({ className }: { className?: string }) => (
  <Badge
    variant="outline"
    className={cn('border-amber-500/60 bg-amber-100 font-mono text-amber-900', className)}
  >
    Draft
  </Badge>
);
