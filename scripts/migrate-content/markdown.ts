import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical';
import type { SanitizedConfig } from 'payload';
import { postBodyFeatures } from '@/lib/payload/editor';

// Converts the body of an MDX post to Payload's Lexical JSON.
//
// `convertMarkdownToLexical` handles Markdown only. MDX is Markdown plus JSX, and the two posts
// use a few things it does not understand, which are rewritten first:
//
//   {/* ... */}      MDX comments: dropped.
//   <br/>            a line break inside a paragraph: kept as a Lexical linebreak node.
//   \( \)            escaped parentheses: unescaped.
//   indented block   extra paragraphs of a list item. Lexical list items hold inline content
//                    only, so they become two linebreaks inside the item. The site renders
//                    them back into separate paragraphs.
//   ![alt](url)      a Markdown image on its own line: becomes an `upload` node. The converter
//                    has no image syntax.
//
// Soft line breaks inside a paragraph become a space, which is how HTML (and MDX) showed them.

const LINEBREAK = '\uE000';
const IMAGE_MARK = '\uE001';
// Stands in for a fenced code block while the rewrites run, so code is never altered.
const FENCE_MARK = '\uE002';

const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/;
const LIST_MARKER = /^(\d+[.)]|[-*+])\s+/;
const FENCE = /^\s*```/;

export type MarkdownImage = { alt: string; source: string };

export type MarkdownConversion = {
  state: any;
  images: MarkdownImage[];
  // Things that did not convert and were left as plain text. Reported to the owner.
  warnings: string[];
};

export const prepareMarkdown = (mdx: string) => {
  const warnings: string[] = [];
  const images: MarkdownImage[] = [];

  const withoutComments = mdx.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  const out: string[] = [];
  const fences: string[] = [];
  let fenceLines: string[] = [];
  const stashFence = () => {
    const token = `${FENCE_MARK}${fences.push(fenceLines.join('\n')) - 1}${FENCE_MARK}`;
    fenceLines = [];
    return token;
  };
  let inFence = false;
  let inList = false;
  let pendingBlank = false;

  for (const raw of withoutComments.split('\n')) {
    const line = raw.trimEnd();

    if (FENCE.test(line)) {
      inList = false;
      pendingBlank = false;
      fenceLines.push(line);
      if (inFence) out.push(stashFence());
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      fenceLines.push(line);
      continue;
    }
    if (line.trim() === '') {
      pendingBlank = true;
      continue;
    }

    const indented = /^\s{2,}\S/.test(line);
    const isMarker = LIST_MARKER.test(line.trimStart());

    if (inList && indented && !isMarker && out.length > 0) {
      // Continues the previous list item. After a blank line it is a new paragraph in the item.
      out[out.length - 1] += pendingBlank
        ? `${LINEBREAK}${LINEBREAK}${line.trim()}`
        : ` ${line.trim()}`;
      pendingBlank = false;
      continue;
    }

    if (pendingBlank) out.push('');
    pendingBlank = false;
    if (!indented) inList = isMarker;

    const image = line.trim().match(IMAGE_LINE);
    if (image) {
      images.push({ alt: image[1] ?? '', source: image[2] ?? '' });
      // The image must be a paragraph of its own: right after a text line it would be joined
      // into that paragraph, and the marker would stay in the text.
      if (out.length > 0 && out[out.length - 1] !== '') out.push('');
      pendingBlank = true;
      out.push(`${IMAGE_MARK}${images.length - 1}${IMAGE_MARK}`);
      continue;
    }
    out.push(line);
  }
  // An unclosed fence runs to the end of the document.
  if (inFence) out.push(stashFence());

  const rewritten = out
    .join('\n')
    // `<br/>`, with the whitespace after it, is one line break.
    .replace(/<br\s*\/?>\s*/g, LINEBREAK)
    .replace(new RegExp(`${LINEBREAK}+$`, 'gm'), '')
    .replace(/\\([()])/g, '$1');

  for (const [, name] of rewritten.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)) {
    warnings.push(`JSX component <${name}> has no Lexical equivalent and was left as text.`);
  }
  for (const [, tag] of rewritten.matchAll(/<([a-z][a-z0-9]*)[\s/>]/g)) {
    warnings.push(`HTML tag <${tag}> has no Lexical equivalent and was left as text.`);
  }
  // Lexical list items hold inline content only, so an image inside one cannot become an upload.
  for (const [, source] of rewritten.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)) {
    warnings.push(`Image ${source} is inside a list item or text and was left as text.`);
  }

  const markdown = rewritten.replace(
    new RegExp(`${FENCE_MARK}(\\d+)${FENCE_MARK}`, 'g'),
    (_, index) => fences[Number(index)] ?? '',
  );

  return { markdown, images, warnings };
};

// Splits text nodes on the line break marker, and swaps image marker paragraphs for uploads.
const finish = (nodes: any[], resolveImage: (index: number) => number | undefined): any[] =>
  nodes.flatMap((node) => {
    if (node.type === 'text' && typeof node.text === 'string' && node.text.includes(LINEBREAK)) {
      const parts: string[] = node.text.split(LINEBREAK);
      return parts.flatMap((part, index) => [
        ...(index > 0 ? [{ type: 'linebreak', version: 1 }] : []),
        ...(part === '' ? [] : [{ ...node, text: part }]),
      ]);
    }

    if (
      node.type === 'paragraph' &&
      node.children?.length === 1 &&
      node.children[0].type === 'text'
    ) {
      const mark = node.children[0].text.match(new RegExp(`^${IMAGE_MARK}(\\d+)${IMAGE_MARK}$`));
      if (mark) {
        const value = resolveImage(Number(mark[1]));
        if (value === undefined) return [];
        return [
          { type: 'upload', version: 3, format: '', relationTo: 'media', value, fields: null },
        ];
      }
    }

    return node.children ? [{ ...node, children: finish(node.children, resolveImage) }] : [node];
  });

export const buildEditorConfig = (config: SanitizedConfig) =>
  editorConfigFactory.fromFeatures({ config, features: postBodyFeatures });

export const convertMdx = async (
  config: SanitizedConfig,
  mdx: string,
  resolveImage: (image: MarkdownImage) => number | undefined,
): Promise<MarkdownConversion> => {
  const { markdown, images, warnings } = prepareMarkdown(mdx);
  const editorConfig = await buildEditorConfig(config);
  const state = convertMarkdownToLexical({ editorConfig, markdown });

  state.root.children = finish(state.root.children, (index) => {
    const image = images[index];
    return image ? resolveImage(image) : undefined;
  });

  return { state, images, warnings };
};
