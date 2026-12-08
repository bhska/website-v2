import HeroSection from '@/components/common/hero-section';
import { JsonLd } from '@/components/common/json-ld';
import { blog, siteURL } from '@/resources';
import { Posts } from './components/posts';
import { Section } from '@/components/common/section';
import { absoluteUrl, ogImagePath, PERSON_ID, pageMetadata } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';

export const metadata = pageMetadata({
  title: blog.title,
  description: blog.description,
  path: '/blog',
});

export default function Blog() {
  return (
    <>
      <HeroSection
        title="Blog"
        description="The entirety of my musings and annotations throughout this existence abundant with melodrama."
      />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          '@id': `${siteURL}/blog#blog`,
          headline: blog.title,
          description: blog.description,
          url: absoluteUrl('/blog'),
          image: absoluteUrl(ogImagePath(blog.title)),
          author: { '@id': PERSON_ID },
        }}
      />

      <Section>
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.08}
          viewport={{ once: true }}
        >
          <div className="flex flex-col p-10">
            <Posts range={[1, 3]} thumbnail />
            <Posts range={[4]} columns="2" />
          </div>
        </ViewAnimation>
      </Section>
    </>
  );
}
