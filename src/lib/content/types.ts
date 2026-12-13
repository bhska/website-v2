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
// A small Lexical-like node tree: the node kinds the content uses (paragraphs, headings, lists,
// quotes, code blocks, images, links and text with formatting). The Payload adapter maps the
// editor's JSON to it, and <RichText> renders it.

// Bitmask, same values as Lexical's text formats.
export const TEXT_FORMAT_BOLD = 1;
export const TEXT_FORMAT_ITALIC = 2;
export const TEXT_FORMAT_STRIKETHROUGH = 4;
export const TEXT_FORMAT_UNDERLINE = 8;
export const TEXT_FORMAT_CODE = 16;
export const TEXT_FORMAT_SUBSCRIPT = 32;
export const TEXT_FORMAT_SUPERSCRIPT = 64;

export type RichTextTextNode = {
  type: 'text';
  text: string;
  format: number;
};

export type RichTextLinebreakNode = { type: 'linebreak' };

export type RichTextLinkNode = {
  type: 'link';
  url: string;
  newTab: boolean;
  children: (RichTextTextNode | RichTextLinebreakNode)[];
};

export type RichTextInlineNode = RichTextTextNode | RichTextLinebreakNode | RichTextLinkNode;

export type RichTextParagraphNode = {
  type: 'paragraph';
  children: RichTextInlineNode[];
};

export type RichTextHeadingNode = {
  type: 'heading';
  tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  children: RichTextInlineNode[];
};

export type RichTextListItemNode = {
  type: 'listitem';
  // Inline content, then optionally a nested list.
  children: (RichTextInlineNode | RichTextListNode)[];
};

export type RichTextListNode = {
  type: 'list';
  listType: 'number' | 'bullet';
  start: number;
  children: RichTextListItemNode[];
};

export type RichTextQuoteNode = {
  type: 'quote';
  children: RichTextInlineNode[];
};

export type RichTextCodeNode = {
  type: 'code';
  language: string;
  code: string;
};

export type RichTextImageNode = {
  type: 'image';
  image: MediaRef;
};

export type RichTextRuleNode = { type: 'horizontalrule' };

export type RichTextBlockNode =
  | RichTextParagraphNode
  | RichTextHeadingNode
  | RichTextListNode
  | RichTextQuoteNode
  | RichTextCodeNode
  | RichTextImageNode
  | RichTextRuleNode;

export type RichTextDocument = {
  root: {
    type: 'root';
    children: RichTextBlockNode[];
  };
};

// --- Site Settings -----------------------------------------------------------

export type Person = {
  firstName: string;
  lastName: string;
  name: string;
  role: string;
  avatar: MediaRef;
  // Short bio for the author box on posts. Empty when the owner has not written one.
  bio?: string;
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
  // Only in draft mode (Live Preview): true when the work has no published version, so visitors
  // cannot see it. A published work with unpublished edits is not marked.
  draft?: boolean;
};

export type Experience = {
  slug: string;
  organization: string;
  role: string;
  // Display label such as 'Dec 2025 - Present', from the start and end dates unless overridden.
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

export type UsesItem = {
  slug: string;
  name: string;
  // Items with the same category are grouped on the Uses page.
  category: string;
  description?: string;
  url?: string;
  image?: MediaRef;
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
  // Only in draft mode (Live Preview): true when the post has no published version, so visitors
  // cannot see it. A published post with unpublished edits is not marked.
  draft?: boolean;
};

export type PostBody =
  { format: 'mdx'; source: string } | { format: 'richtext'; document: RichTextDocument };

export type Post = PostSummary & {
  body: PostBody;
};
