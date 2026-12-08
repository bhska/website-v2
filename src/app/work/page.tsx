import HeroSection from '@/components/common/hero-section';
import WorkList from './components/work-list';
import { HighlightedWorks } from '@/components/sections/highlighted-works';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Work',
  description:
    'Selected projects by Azra Muhammad Bhaskarogra: web apps, experiments and digital products built for clients and for himself, from front-end to infrastructure.',
  path: '/work',
});

export default function Work() {
  return (
    <>
      <HeroSection
        title="Work"
        description="A compendium of inventive experiments, coded odysseys, and meticulously sculpted digital constructs reflecting my explorative forays into technological innovation."
      />

      <HighlightedWorks showLink={false} />

      <WorkList />
    </>
  );
}
