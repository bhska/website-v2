import type { Metadata } from 'next';
import HeroSection from '@/components/common/hero-section';
import { getPageCopy } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';

export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await pageMetadataFor('uses', '/uses')),
  // Hero-only stub until it lists real items.
  robots: { index: false },
});

export default async function Uses() {
  const copy = await getPageCopy('uses');

  return <HeroSection title={copy.heroTitle} description={copy.heroDescription} />;
}
