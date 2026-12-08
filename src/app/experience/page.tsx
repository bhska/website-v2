import { ExpList } from './components/exp-list';
import HeroSection from '@/components/common/hero-section';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Experience',
  description:
    'Work experience of Azra Muhammad Bhaskarogra, from front-end engineering at KodingWorks and DirectMail to leading software engineering at Lazuardy.',
  path: '/experience',
});

export default function Experience() {
  return (
    <>
      <HeroSection
        title="Experience"
        description="An anthology of endeavors, technical articulations, and algorithmic craftsmanship manifesting my ventures into software orchestration, drone-centric robotics, and digital interface alchemy."
      />
      <ExpList />
    </>
  );
}
