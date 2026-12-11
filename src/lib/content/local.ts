import 'server-only';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { awards } from './local-data/awards';
import { certificates } from './local-data/certificates';
import { experiences } from './local-data/experiences';
import { galleryItems } from './local-data/gallery';
import { navigation } from './local-data/navigation';
import { contactLinks, pageCopy, person, siteSeo } from './local-data/site';
import { usesItems } from './local-data/uses';
import { works } from './local-data/works';
import { withSlugs } from './slug';
import type { ContentSource } from './source';
import type { Post, PostLanguage, PostSummary } from './types';

// MDX posts stay next to the app for now. The CMS adapter replaces this directory.
const POSTS_DIR = path.join(process.cwd(), 'src', 'app', '(site)', 'blog', 'posts');

const toIsoDate = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString().split('T')[0] ?? '';
  return typeof value === 'string' ? value : '';
};

const toTags = (value: unknown): string[] =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

const readPosts = async (): Promise<Post[]> => {
  let files: string[];
  try {
    files = (await readdir(POSTS_DIR)).filter((file) => path.extname(file) === '.mdx');
  } catch {
    return [];
  }

  const posts = await Promise.all(
    files.map(async (file): Promise<Post> => {
      const { data, content } = matter(await readFile(path.join(POSTS_DIR, file), 'utf-8'));
      const title: string = data.title || '';
      const language: PostLanguage = data.lang === 'id' ? 'id' : 'en';

      return {
        slug: path.basename(file, path.extname(file)),
        title,
        publishedAt: toIsoDate(data.publishedAt),
        summary: data.summary || '',
        language,
        tags: toTags(data.tag),
        // Decorative thumbnail, so no alt text.
        image: data.image ? { src: data.image, alt: '' } : undefined,
        body: { format: 'mdx', source: content },
      };
    }),
  );

  return posts.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
};

const toSummary = ({ body: _body, ...summary }: Post): PostSummary => summary;

export const localSource: ContentSource = {
  async getSiteSettings() {
    return {
      person: {
        ...person,
        avatar: { src: person.avatar, alt: person.name },
        languages: [...person.languages],
      },
      contactLinks: contactLinks.map((link) => ({ ...link })),
      navigation: navigation.map((link) => ({ ...link })),
      seo: { ...siteSeo },
    };
  },

  async getPageCopy(page) {
    return { ...pageCopy[page] };
  },

  async listWorks({ highlighted } = {}) {
    const all = withSlugs(works, (work) => work.title).map((work) => ({
      slug: work.slug,
      title: work.title,
      description: work.description,
      client: work.client,
      category: work.category,
      year: Number(work.year),
      participation: work.participation,
      techStack: [...work.techStack],
      images: (work.images ?? []).map((src) => ({
        src,
        alt: `${work.title} - ${src.split('/').pop()}`,
      })),
      url: work.url,
      highlighted: work.highlighted === true,
    }));

    return highlighted === undefined ? all : all.filter((work) => work.highlighted === highlighted);
  },

  async listExperiences() {
    return withSlugs(experiences, (experience) => experience.organization).map((experience) => ({
      slug: experience.slug,
      organization: experience.organization,
      role: experience.role,
      period: experience.period,
      status: [...experience.status],
      description: experience.description,
      logo: { src: experience.logo, alt: `${experience.organization} logo` },
      url: experience.url,
      layout: experience.layout,
    }));
  },

  async listAwards() {
    return withSlugs(awards, (award) => award.title).map((award) => ({
      slug: award.slug,
      title: award.title,
      organization: award.organization,
      year: Number(award.year),
      description: award.description,
    }));
  },

  async listCertificates() {
    return withSlugs(certificates, (certificate) => certificate.title).map((certificate) => ({
      slug: certificate.slug,
      title: certificate.title,
      year: certificate.year,
      image: { src: certificate.image, alt: certificate.title },
      credentialId: certificate.credential_id || undefined,
    }));
  },

  async listGalleryItems() {
    return withSlugs(galleryItems, (item) => item.text).map((item) => ({
      slug: item.slug,
      label: item.text,
      image: { src: item.image, alt: item.text },
    }));
  },

  async listUsesItems() {
    return withSlugs(usesItems, (item) => item.name).map((item) => ({
      slug: item.slug,
      name: item.name,
      category: item.category,
    }));
  },

  async listPosts() {
    return (await readPosts()).map(toSummary);
  },

  async getPost(slug) {
    return (await readPosts()).find((post) => post.slug === slug) ?? null;
  },
};
