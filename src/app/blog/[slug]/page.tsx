import { notFound } from 'next/navigation';
import { getPosts } from '@/lib/utils';
import {
  absoluteUrl,
  ogImagePath,
  PERSON_ID,
  SITE_TITLE_SUFFIX,
  truncateDescription,
} from '@/lib/seo';
import { JsonLd } from '@/components/common/json-ld';
import { formatDate } from '@/lib/date';
import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CustomMDX } from '@/components/common/mdx';
import ScrollToHash from '@/components/common/scroll-to-hash';
import { Section } from '@/components/common/section';
import { ArrowLeft } from 'lucide-react';
import { ViewAnimation } from '@/providers/view-animation';

export async function generateStaticParams() {
  const posts = getPosts(['src', 'app', 'blog', 'posts']);

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

const LOCALES = { en: 'en_US', id: 'id_ID' } as const;

const getPostImage = (post: { metadata: { image?: string; title: string } }) =>
  post.metadata.image || ogImagePath(post.metadata.title);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPosts(['src', 'app', 'blog', 'posts']).find((post) => post.slug === slug);

  if (!post) {
    return {};
  }

  const { title, publishedAt: publishedTime, summary, lang } = post.metadata;
  const description = truncateDescription(summary);
  const path = `/blog/${post.slug}`;
  const ogImage = getPostImage(post);
  const socialTitle = `${title} · ${SITE_TITLE_SUFFIX}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      siteName: `${SITE_TITLE_SUFFIX}'s Portfolio`,
      type: 'article',
      publishedTime,
      url: path,
      locale: LOCALES[lang],
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function Blog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPosts(['src', 'app', 'blog', 'posts']).find((post) => post.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <Section className="px-2 py-8">
      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.04}
        viewport={{ once: true }}
      >
        <article lang={post.metadata.lang} className="mx-auto flex max-w-md flex-col gap-2">
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: post.metadata.title,
              datePublished: post.metadata.publishedAt,
              dateModified: post.metadata.publishedAt,
              description: post.metadata.summary,
              inLanguage: post.metadata.lang,
              image: absoluteUrl(getPostImage(post)),
              url: absoluteUrl(`/blog/${post.slug}`),
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': absoluteUrl(`/blog/${post.slug}`),
              },
              author: { '@id': PERSON_ID },
            }}
          />

          <Link href="/blog" className="w-max">
            <Button variant="outline" size="sm" className="w-fit">
              <ArrowLeft />
              Posts
            </Button>
          </Link>
          <div className="flex flex-col gap-3 py-3">
            <h1 className="font-mono text-2xl font-medium sm:text-4xl">{post.metadata.title}</h1>
            <span>{post.metadata.publishedAt && formatDate(post.metadata.publishedAt)}</span>
          </div>

          <div className="flex flex-col gap-2">
            <CustomMDX source={post.content} />
          </div>
          <ScrollToHash />
        </article>
      </ViewAnimation>
    </Section>
  );
}
