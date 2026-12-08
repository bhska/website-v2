import HeroSection from '@/components/common/hero-section';
import Achievement from '@/app/about/components/achievement';
import Awards from '@/app/about/components/awards';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About',
  description:
    'Meet Azra Muhammad Bhaskarogra, a software engineer from Indonesia: his awards, achievements and journey through software, robotics and design.',
  path: '/about',
});

export default function About() {
  return (
    <>
      <HeroSection
        title="About Me"
        description="A curated assemblage of reflections, annotations, and musings chronicling my odyssey through an existence richly embroidered with technological fascination, robotic pursuits, athletic diversions, and interface artistry."
      />

      <Awards />
      <Achievement />
    </>
  );
}
