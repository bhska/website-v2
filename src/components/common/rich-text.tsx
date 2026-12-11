import Image from 'next/image';
import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import {
  type RichTextBlockNode,
  type RichTextDocument,
  type RichTextInlineNode,
  type RichTextListNode,
  type RichTextTextNode,
  TEXT_FORMAT_BOLD,
  TEXT_FORMAT_CODE,
  TEXT_FORMAT_ITALIC,
  TEXT_FORMAT_STRIKETHROUGH,
  TEXT_FORMAT_SUBSCRIPT,
  TEXT_FORMAT_SUPERSCRIPT,
  TEXT_FORMAT_UNDERLINE,
} from '@/lib/content/types';
import { CodeBlock } from './code-block';
import { CustomLink } from './custom-link';

// `inline` is the compact style used inside cards (experience descriptions). `article` matches
// what the MDX renderer (./mdx.tsx) produced for blog posts: same classes on paragraphs and
// headings, so a post looks the same whichever way it is stored.
export type RichTextVariant = 'inline' | 'article';

const PARAGRAPH_CLASS: Record<RichTextVariant, string> = {
  inline: 'prose',
  article: 'prose mt-2 mb-3',
};

const HEADING_CLASS = {
  h1: 'text-3xl md:text-4xl  font-medium font-mono',
  h2: 'text-2xl md:text-3xl  font-medium font-mono',
  h3: 'text-xl md:text-2xl  font-medium font-mono',
  h4: 'text-lg md:text-xl  font-medium font-mono',
  h5: 'text-md md:text-lg  font-medium font-mono',
  h6: 'text-sm md:text-base  font-medium font-mono',
} as const;

// Same anchor ids as the MDX renderer, so existing #fragment links keep working.
const headingId = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, '-and-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');

const plainText = (nodes: RichTextInlineNode[]): string =>
  nodes
    .map((node) => {
      if (node.type === 'text') return node.text;
      if (node.type === 'link') return plainText(node.children);
      return '';
    })
    .join('');

const TextNode = ({ node }: { node: RichTextTextNode }) => {
  let content = <>{node.text}</>;
  if (node.format & TEXT_FORMAT_CODE) content = <code>{content}</code>;
  if (node.format & TEXT_FORMAT_SUBSCRIPT) content = <sub>{content}</sub>;
  if (node.format & TEXT_FORMAT_SUPERSCRIPT) content = <sup>{content}</sup>;
  if (node.format & TEXT_FORMAT_STRIKETHROUGH) content = <s>{content}</s>;
  if (node.format & TEXT_FORMAT_UNDERLINE) content = <u>{content}</u>;
  if (node.format & TEXT_FORMAT_BOLD) content = <strong>{content}</strong>;
  if (node.format & TEXT_FORMAT_ITALIC) content = <em>{content}</em>;
  return content;
};

const Inline = ({ nodes }: { nodes: RichTextInlineNode[] }) => (
  <>
    {nodes.map((node, index) => {
      // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
      const key = index;
      if (node.type === 'text') return <TextNode key={key} node={node} />;
      if (node.type === 'linebreak') return <br key={key} />;
      return (
        <CustomLink
          key={key}
          href={node.url}
          {...(node.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          <Inline nodes={node.children} />
        </CustomLink>
      );
    })}
  </>
);

// Lexical list items hold inline content only. In an article an item reads as paragraphs, like
// a loose Markdown list: two line breaks in a row start a new paragraph inside the item.
const splitParagraphs = (nodes: RichTextInlineNode[]): RichTextInlineNode[][] => {
  const paragraphs: RichTextInlineNode[][] = [[]];
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index] as RichTextInlineNode;
    if (node.type === 'linebreak' && nodes[index + 1]?.type === 'linebreak') {
      paragraphs.push([]);
      index += 1;
      continue;
    }
    paragraphs[paragraphs.length - 1]?.push(node);
  }
  return paragraphs.filter((paragraph) => paragraph.length > 0);
};

const List = ({ list, variant }: { list: RichTextListNode; variant: RichTextVariant }) => {
  const Tag = list.listType === 'number' ? 'ol' : 'ul';
  return (
    <Tag start={list.listType === 'number' && list.start !== 1 ? list.start : undefined}>
      {list.children.map((item, index) => {
        const inline = item.children.filter(
          (child): child is RichTextInlineNode => child.type !== 'list',
        );
        const nested = item.children.filter(
          (child): child is RichTextListNode => child.type === 'list',
        );
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
          <li key={index}>
            {variant === 'article' ? (
              splitParagraphs(inline).map((paragraph, paragraphIndex) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
                <p key={paragraphIndex} className={PARAGRAPH_CLASS.article}>
                  <Inline nodes={paragraph} />
                </p>
              ))
            ) : (
              <Inline nodes={inline} />
            )}
            {nested.map((child, nestedIndex) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
              <List key={nestedIndex} list={child} variant={variant} />
            ))}
          </li>
        );
      })}
    </Tag>
  );
};

const Block = ({ node, variant }: { node: RichTextBlockNode; variant: RichTextVariant }) => {
  switch (node.type) {
    case 'paragraph':
      return (
        <p className={PARAGRAPH_CLASS[variant]}>
          <Inline nodes={node.children} />
        </p>
      );
    case 'heading': {
      const Tag = node.tag;
      return (
        <Tag
          id={headingId(plainText(node.children))}
          className={cn(
            'scroll-mt-24',
            variant === 'article' && 'mt-10 mb-3',
            HEADING_CLASS[node.tag],
          )}
        >
          <Inline nodes={node.children} />
        </Tag>
      );
    }
    case 'list':
      return <List list={node} variant={variant} />;
    case 'quote':
      return (
        <div className="prose">
          <blockquote>
            <p>
              <Inline nodes={node.children} />
            </p>
          </blockquote>
        </div>
      );
    case 'code':
      return <CodeBlock language={node.language || undefined} value={node.code} readOnly />;
    case 'image': {
      const { src, alt, width, height } = node.image;
      if (!width || !height) return null;
      // Same classes as an image in MDX.
      return (
        <Image
          className="my-8 h-auto w-full rounded-lg object-contain"
          alt={alt}
          src={src}
          width={width}
          height={height}
        />
      );
    }
    case 'horizontalrule':
      return <hr />;
  }
};

// Renders a RichTextDocument without a wrapper element, so the caller controls the container.
export const RichText = ({
  document,
  variant = 'inline',
}: {
  document: RichTextDocument;
  variant?: RichTextVariant;
}) => (
  <>
    {document.root.children.map((node, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
      <Fragment key={index}>
        <Block node={node} variant={variant} />
      </Fragment>
    ))}
  </>
);
