import HeroSection from '@/components/common/hero-section';
import Achievement from '@/app/(site)/about/components/achievement';
import Awards from '@/app/(site)/about/components/awards';
import { getPageCopy } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';

export const generateMetadata = () => pageMetadataFor('about', '/about');

export default async function About() {
  const copy = await getPageCopy('about');

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      <Awards />
      <Achievement />
    </>
  );
}
