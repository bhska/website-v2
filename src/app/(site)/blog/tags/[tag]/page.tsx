import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import HeroSection from '@/components/common/hero-section';
import { JsonLd } from '@/components/common/json-ld';
import { Section } from '@/components/common/section';
import { Button } from '@/components/ui/button';
import { listPosts } from '@/lib/content';
import { collectTags, tagSlug } from '@/lib/post-tags';
import { absoluteUrl, NOT_FOUND_METADATA, pageMetadata, PERSON_ID } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';
import { Posts } from '../../components/posts';

export async function generateStaticParams() {
  return collectTags(await listPosts()).map(({ slug }) => ({ tag: slug }));
}

const findTag = async (slug: string) =>
  collectTags(await listPosts()).find((entry) => entry.slug === slug);

const describe = (label: string, count: number) =>
  `${count} ${count === 1 ? 'post' : 'posts'} tagged ${label}.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const entry = await findTag(tag);
  if (!entry) return NOT_FOUND_METADATA;

  return pageMetadata({
    title: `Posts tagged ${entry.label}`,
    description: describe(entry.label, entry.posts.length),
    path: `/blog/tags/${entry.slug}`,
  });
}

export default async function BlogTag({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  // `tagSlug` keeps a hand-typed URL such as /blog/tags/Next.js from rendering a second copy.
  const entry = tagSlug(tag) === tag ? await findTag(tag) : undefined;
  if (!entry) notFound();

  const path = `/blog/tags/${entry.slug}`;

  return (
    <>
      <HeroSection
        title={`#${entry.label}`}
        description={describe(entry.label, entry.posts.length)}
      />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `Posts tagged ${entry.label}`,
          url: absoluteUrl(path),
          author: { '@id': PERSON_ID },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: entry.posts.map((post, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(`/blog/${post.slug}`),
              name: post.title,
            })),
          },
        }}
      />

      <Section>
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.08}
          viewport={{ once: true }}
        >
          <div className="flex flex-col gap-6 p-10">
            <Button asChild variant="outline" size="sm" className="w-fit">
              <Link href="/blog">
                <ArrowLeft />
                Posts
              </Link>
            </Button>
            <Posts posts={entry.posts} thumbnail />
          </div>
        </ViewAnimation>
      </Section>
    </>
  );
}
