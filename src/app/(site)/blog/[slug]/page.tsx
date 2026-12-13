import { redirectOrNotFound } from '@/lib/content/redirects';
import { getPost, getSiteSettings, listPosts } from '@/lib/content';
import type { PostSummary } from '@/lib/content/types';
import { relatedPosts, tagPath, uniqueTags } from '@/lib/post-tags';
import {
  absoluteUrl,
  FEED_ALTERNATES,
  NOT_FOUND_METADATA,
  ogImagePath,
  PERSON_ID,
  SITE_TITLE_SUFFIX,
  truncateDescription,
} from '@/lib/seo';
import { JsonLd } from '@/components/common/json-ld';
import { DraftBadge } from '@/components/common/draft-badge';
import { formatDate } from '@/lib/date';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CustomMDX } from '@/components/common/mdx';
import { RichText } from '@/components/common/rich-text';
import ScrollToHash from '@/components/common/scroll-to-hash';
import { Section } from '@/components/common/section';
import { ArrowLeft } from 'lucide-react';
import { ViewAnimation } from '@/providers/view-animation';
import { AuthorBox } from '../components/author-box';
import { Posts } from '../components/posts';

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
    return NOT_FOUND_METADATA;
  }

  const { title, publishedAt: publishedTime, summary, language } = post;
  const description = truncateDescription(summary);
  const path = `/blog/${post.slug}`;
  const ogImage = getPostImage(post);
  const socialTitle = `${title} · ${SITE_TITLE_SUFFIX}`;

  return {
    title,
    description,
    alternates: { canonical: path, types: FEED_ALTERNATES },
    openGraph: {
      title: socialTitle,
      description,
      siteName: `${SITE_TITLE_SUFFIX}'s Portfolio`,
      type: 'article',
      publishedTime,
      tags: post.tags,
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

  const [{ person, contactLinks }, allPosts] = await Promise.all([getSiteSettings(), listPosts()]);
  const related = relatedPosts(post, allPosts);
  const tags = uniqueTags(post.tags);

  return (
    <>
      <Section className="px-6 py-8">
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.04}
          viewport={{ once: true }}
        >
          <article
            lang={post.language}
            className="mx-auto flex max-w-md min-w-0 flex-col gap-2 [&_a]:wrap-anywhere [&_pre]:max-w-full"
          >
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
                ...(tags.length > 0 && { keywords: tags.join(', ') }),
                url: absoluteUrl(`/blog/${post.slug}`),
                mainEntityOfPage: {
                  '@type': 'WebPage',
                  '@id': absoluteUrl(`/blog/${post.slug}`),
                },
                author: { '@id': PERSON_ID },
              }}
            />

            <Button asChild variant="outline" size="sm" className="w-fit">
              <Link href="/blog">
                <ArrowLeft />
                Posts
              </Link>
            </Button>
            <div className="flex flex-col gap-3 py-3">
              <h1 className="font-mono text-2xl font-medium break-words sm:text-4xl">
                {post.title}
              </h1>
              <span className="flex items-center gap-2">
                {post.draft && <DraftBadge />}
                {post.publishedAt && formatDate(post.publishedAt)}
              </span>
              {tags.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Tags">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <Badge variant="outline" asChild>
                        <Link href={tagPath(tag)}>{tag}</Link>
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {post.body.format === 'mdx' ? (
                <CustomMDX source={post.body.source} />
              ) : (
                <RichText document={post.body.document} variant="article" />
              )}
            </div>
            <AuthorBox person={person} links={contactLinks} />
            <ScrollToHash />
          </article>
        </ViewAnimation>
      </Section>

      {related.posts.length > 0 && (
        <Section>
          <div className="flex flex-col gap-6 p-10">
            <h2 className="font-mono text-2xl font-medium">
              {related.sharesTags ? 'Related posts' : 'More posts'}
            </h2>
            <Posts posts={related.posts} />
          </div>
        </Section>
      )}
    </>
  );
}
