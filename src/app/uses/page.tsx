import type { Metadata } from 'next';
import HeroSection from '@/components/common/hero-section';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Uses',
    description:
      'The tools, software and gear Azra Muhammad Bhaskarogra uses every day to design, build and ship software, from editors and frameworks to hardware.',
    path: '/uses',
  }),
  // Hero-only stub until it lists real items.
  robots: { index: false },
};

export default function Uses() {
  return (
    <HeroSection
      title="Uses"
      description="The tools, software and gear I rely on to design, build and ship software, from editors and frameworks to the hardware on my desk."
    />
  );
}
