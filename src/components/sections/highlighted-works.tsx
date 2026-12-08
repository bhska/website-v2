import { listWorks } from '@/lib/content';
import { HighlightedWorksView } from './highlighted-works-view';

const MAX_HIGHLIGHTED_WORKS = 3;

export async function HighlightedWorks({
  className,
  showLink,
}: {
  className?: string;
  showLink?: boolean;
}) {
  const works = (await listWorks({ highlighted: true })).slice(0, MAX_HIGHLIGHTED_WORKS);

  return <HighlightedWorksView works={works} className={className} showLink={showLink} />;
}
