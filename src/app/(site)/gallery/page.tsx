import HeroSection from '@/components/common/hero-section';
import { Section } from '@/components/common/section';
import { getPageCopy, listGalleryItems } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';
import { GalleryView } from './gallery-view';

export const generateMetadata = () => pageMetadataFor('gallery', '/gallery');

export default async function Gallery() {
  const [copy, items] = await Promise.all([getPageCopy('gallery'), listGalleryItems()]);

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.08}
        viewport={{ once: true }}
      >
        <Section>
          <GalleryView items={items} />
        </Section>
      </ViewAnimation>
    </>
  );
}
