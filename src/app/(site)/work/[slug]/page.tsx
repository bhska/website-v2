import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CmsImage } from '@/components/common/cms-image';
import { DraftBadge } from '@/components/common/draft-badge';
import { JsonLd } from '@/components/common/json-ld';
import { Section } from '@/components/common/section';
import { Button } from '@/components/ui/button';
import { listWorks } from '@/lib/content';
import { redirectOrNotFound } from '@/lib/content/redirects';
import type { Work } from '@/lib/content/types';
import {
  absoluteUrl,
  FEED_ALTERNATES,
  NOT_FOUND_METADATA,
  ogImagePath,
  PERSON_ID,
  SITE_TITLE_SUFFIX,
  truncateDescription,
} from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';

export async function generateStaticParams() {
  return (await listWorks()).map((work) => ({ slug: work.slug }));
}

const findWork = async (slug: string): Promise<Work | undefined> =>
  (await listWorks()).find((work) => work.slug === slug);

const getWorkImage = (work: Work) => work.images[0]?.src || ogImagePath(work.title);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = await findWork(slug);
  if (!work) return NOT_FOUND_METADATA;

  const description = truncateDescription(work.description);
  const path = `/work/${work.slug}`;
  const image = getWorkImage(work);
  const socialTitle = `${work.title} · ${SITE_TITLE_SUFFIX}`;

  return {
    title: work.title,
    description,
    alternates: { canonical: path, types: FEED_ALTERNATES },
    openGraph: {
      title: socialTitle,
      description,
      siteName: `${SITE_TITLE_SUFFIX}'s Portfolio`,
      type: 'website',
      url: path,
      locale: 'en_US',
      images: [{ url: image, alt: work.images[0]?.alt || work.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

// With an odd number of images the first one spans both columns.
const spansRow = (index: number, count: number) => index === 0 && count % 2 === 1;

const Detail = ({ label, value }: { label: string; value: string | number }) => (
  <div className="flex flex-col gap-1">
    <dt className="text-muted-foreground font-mono text-xs">{label}</dt>
    <dd className="text-sm">{value}</dd>
  </div>
);

export default async function WorkDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = await findWork(slug);

  if (!work) {
    // A renamed work leaves a redirect from its old URL, created automatically.
    return redirectOrNotFound(`/work/${slug}`);
  }

  const path = `/work/${work.slug}`;

  return (
    <Section className="px-6 py-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: work.title,
          headline: work.title,
          description: work.description,
          url: absoluteUrl(path),
          mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(path) },
          image:
            work.images.length > 0
              ? work.images.map((image) => absoluteUrl(image.src))
              : [absoluteUrl(ogImagePath(work.title))],
          genre: work.category,
          dateCreated: String(work.year),
          copyrightYear: work.year,
          ...(work.techStack.length > 0 && { keywords: work.techStack.join(', ') }),
          ...(work.url && { sameAs: work.url }),
          author: { '@id': PERSON_ID },
          creator: { '@id': PERSON_ID },
        }}
      />

      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.04}
        viewport={{ once: true }}
      >
        <article className="mx-auto flex max-w-3xl flex-col gap-4">
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/work">
              <ArrowLeft />
              Work
            </Link>
          </Button>

          <div className="flex flex-col gap-4 py-3">
            {work.draft && <DraftBadge />}
            <h1 className="font-mono text-2xl font-medium sm:text-4xl">{work.title}</h1>

            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              <Detail label="Client" value={work.client} />
              <Detail label="Category" value={work.category} />
              {work.participation && <Detail label="Role" value={work.participation} />}
              <Detail label="Year" value={work.year} />
            </dl>

            <p className="prose !w-full">{work.description}</p>
          </div>

          {work.images.length > 0 ? (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {work.images.map((image, index) => (
                <li
                  key={image.src}
                  className={spansRow(index, work.images.length) ? 'sm:col-span-2' : ''}
                >
                  <div
                    className="relative overflow-hidden rounded-2xl border border-neutral-300/20 bg-neutral-200/40"
                    style={{
                      aspectRatio:
                        image.width && image.height ? `${image.width}/${image.height}` : '16/9',
                    }}
                  >
                    <CmsImage
                      media={image}
                      fill
                      className="object-contain"
                      sizes={
                        spansRow(index, work.images.length)
                          ? '(max-width: 768px) 100vw, 768px'
                          : '(max-width: 639px) 100vw, 384px'
                      }
                      priority={index === 0}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-[200px] w-full items-center justify-center rounded-2xl border border-neutral-300/20 bg-neutral-200/40 px-6">
              <p className="text-center text-sm text-neutral-500">
                No photos added yet. Due to NDA or will be updated periodically.
              </p>
            </div>
          )}

          {work.techStack.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
              {work.techStack.map((tech) => (
                <li key={tech} className="rounded-full bg-neutral-200 px-2 py-1 text-xs">
                  {tech}
                </li>
              ))}
            </ul>
          )}

          {work.url && (
            <Button asChild variant="outline" className="w-fit">
              <a href={work.url} target="_blank" rel="noopener noreferrer">
                Visit
                <ArrowUpRight />
              </a>
            </Button>
          )}
        </article>
      </ViewAnimation>
    </Section>
  );
}
