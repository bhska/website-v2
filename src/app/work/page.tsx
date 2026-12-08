import HeroSection from '@/components/common/hero-section';
import WorkList from './components/work-list';
import { HighlightedWorks } from '@/components/sections/highlighted-works';
import { getPageCopy, listWorks } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';

export const generateMetadata = () => pageMetadataFor('work', '/work');

export default async function Work() {
  const [copy, works] = await Promise.all([getPageCopy('work'), listWorks()]);

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      <HighlightedWorks showLink={false} />

      <WorkList works={works} />
    </>
  );
}
