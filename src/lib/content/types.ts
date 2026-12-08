// Domain types for content. Named after the glossary in CONTEXT.md.
// Everything here is plain, serialisable data (no JSX, functions or getters), so it can be
// passed from server components to client components as props. This file has no imports and
// no `server-only` marker, so client components may `import type` from it.

export type MediaRef = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

// --- Rich text ---------------------------------------------------------------
// A small Lexical-like node tree. Only the node kinds the data uses today exist;
// headings, lists and links arrive with the Payload/Lexical adapter.

// Bitmask, same values as Lexical's text formats.
export const TEXT_FORMAT_BOLD = 1;
export const TEXT_FORMAT_ITALIC = 2;

export type RichTextTextNode = {
  type: 'text';
  text: string;
  format: number;
};

export type RichTextParagraphNode = {
  type: 'paragraph';
  children: RichTextTextNode[];
};

export type RichTextDocument = {
  root: {
    type: 'root';
    children: RichTextParagraphNode[];
  };
};

// --- Site Settings -----------------------------------------------------------

export type Person = {
  firstName: string;
  lastName: string;
  name: string;
  role: string;
  avatar: MediaRef;
  // IANA time zone identifier, e.g. 'Asia/Jakarta'.
  location: string;
  languages: string[];
};

export type ContactLink = {
  name: string;
  icon: string;
  url: string;
};

export type NavigationLink = {
  href: string;
  label: string;
};

export type SiteSettings = {
  person: Person;
  contactLinks: ContactLink[];
  navigation: NavigationLink[];
  // Site-wide SEO defaults.
  seo: {
    title: string;
    description: string;
  };
};

// --- Page Copy ---------------------------------------------------------------

export type PageKey =
  'home' | 'about' | 'work' | 'experience' | 'gallery' | 'blog' | 'contact' | 'uses';

export type PageCopy = {
  heroTitle: string;
  heroDescription: string;
  seoTitle: string;
  seoDescription: string;
};

// --- Collections -------------------------------------------------------------
// Every item has a stable `slug`, unique within its collection.

export type Work = {
  slug: string;
  title: string;
  description: string;
  client: string;
  category: string;
  year: number;
  participation?: string;
  techStack: string[];
  images: MediaRef[];
  url?: string;
  highlighted: boolean;
};

export type Experience = {
  slug: string;
  organization: string;
  role: string;
  // Display label such as 'Dec 2025 - Present'. Structured start/end dates come with the CMS.
  period: string;
  // Work mode and contract type badges, e.g. ['remote', 'freelance'].
  status: string[];
  description: RichTextDocument;
  logo: MediaRef;
  url?: string;
  // Which side the logo column sits on, alternating down the list.
  layout: 'normal' | 'reverse';
};

export type Award = {
  slug: string;
  title: string;
  organization: string;
  year: number;
  description: string;
};

export type Certificate = {
  slug: string;
  title: string;
  year: number;
  image: MediaRef;
  credentialId?: string;
  credentialUrl?: string;
};

export type GalleryItem = {
  slug: string;
  // Short label, shown on the home page 3D gallery.
  label: string;
  caption?: string;
  image: MediaRef;
};

// --- Posts -------------------------------------------------------------------

export type PostLanguage = 'en' | 'id';

export type PostSummary = {
  slug: string;
  title: string;
  // ISO date, 'YYYY-MM-DD'.
  publishedAt: string;
  summary: string;
  language: PostLanguage;
  tags: string[];
  image?: MediaRef;
};

export type PostBody =
  { format: 'mdx'; source: string } | { format: 'richtext'; document: RichTextDocument };

export type Post = PostSummary & {
  body: PostBody;
};
