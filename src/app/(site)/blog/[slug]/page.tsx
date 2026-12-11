import { redirectOrNotFound } from '@/lib/content/redirects';
import { getPost, listPosts } from '@/lib/content';
import type { PostSummary } from '@/lib/content/types';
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
import { RichText } from '@/components/common/rich-text';
import ScrollToHash from '@/components/common/scroll-to-hash';
import { Section } from '@/components/common/section';
import { ArrowLeft } from 'lucide-react';
import { ViewAnimation } from '@/providers/view-animation';

export async function generateStaticParams() {
  const posts = await listPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

const LOCALES = { en: 'en_US', id: 'id_ID' } as const;

const getPostImage = (post: PostSummary) => post.image?.src || ogImagePath(post.title);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {};
  }

  const { title, publishedAt: publishedTime, summary, language } = post;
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
      locale: LOCALES[language],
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
  const post = await getPost(slug);

  if (!post) {
    // An unknown slug may have a redirect created in the admin, for example after a rename.
    return redirectOrNotFound(`/blog/${slug}`);
  }

  return (
    <Section className="px-2 py-8">
      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.04}
        viewport={{ once: true }}
      >
        <article lang={post.language} className="mx-auto flex max-w-md flex-col gap-2">
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: post.title,
              datePublished: post.publishedAt,
              dateModified: post.publishedAt,
              description: post.summary,
              inLanguage: post.language,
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
            <h1 className="font-mono text-2xl font-medium sm:text-4xl">{post.title}</h1>
            <span>{post.publishedAt && formatDate(post.publishedAt)}</span>
          </div>

          <div className="flex flex-col gap-2">
            {post.body.format === 'mdx' ? (
              <CustomMDX source={post.body.source} />
            ) : (
              <RichText document={post.body.document} variant="article" />
            )}
          </div>
          <ScrollToHash />
        </article>
      </ViewAnimation>
    </Section>
  );
}
