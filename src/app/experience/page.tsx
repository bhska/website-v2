import { ExpList } from './components/exp-list';
import HeroSection from '@/components/common/hero-section';
import { getPageCopy } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';

export const generateMetadata = () => pageMetadataFor('experience', '/experience');

export default async function Experience() {
  const copy = await getPageCopy('experience');

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />
      <ExpList />
    </>
  );
}
