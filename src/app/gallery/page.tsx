import HeroSection from '@/components/common/hero-section';
import { Section } from '@/components/common/section';
import { galleryItems } from '@/configs/gallery';
import { pageMetadata } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';
import { GalleryView } from './gallery-view';

export const metadata = pageMetadata({
  title: 'Gallery',
  description:
    "Photos from Azra Muhammad Bhaskarogra's journey in software, robotics competitions, community events and teamwork, from KRTI to GDG DevFest.",
  path: '/gallery',
});

export default function Gallery() {
  return (
    <>
      <HeroSection
        title="Gallery"
        description="A curated visual anthology capturing fragments and chronicles of my technological odyssey—showcasing endeavors in software craftsmanship, robotic ingenuity, collaborative ventures, and digital explorations."
      />

      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.08}
        viewport={{ once: true }}
      >
        <Section>
          <GalleryView items={galleryItems} />
        </Section>
      </ViewAnimation>
    </>
  );
}
