import HeroSection from '@/components/common/hero-section';
import { JsonLd } from '@/components/common/json-ld';
import { siteURL } from '@/resources';
import { getPageCopy } from '@/lib/content';
import { Posts } from './components/posts';
import { Section } from '@/components/common/section';
import { absoluteUrl, ogImagePath, PERSON_ID, pageMetadataFor } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';

export const generateMetadata = () => pageMetadataFor('blog', '/blog');

export default async function Blog() {
  const copy = await getPageCopy('blog');

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          '@id': `${siteURL}/blog#blog`,
          headline: copy.seoTitle,
          description: copy.seoDescription,
          url: absoluteUrl('/blog'),
          image: absoluteUrl(ogImagePath(copy.seoTitle)),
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
            <Posts range={[1, 3]} thumbnail emptyMessage="No posts yet. Check back soon." />
            <Posts range={[4]} columns="2" />
          </div>
        </ViewAnimation>
      </Section>
    </>
  );
}
