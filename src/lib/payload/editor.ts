import { BlocksFeature, CodeBlock, lexicalEditor } from '@payloadcms/richtext-lexical';
import type { LexicalEditorProps } from '@payloadcms/richtext-lexical';

// Post bodies get everything the default editor has (headings, lists, links, quotes, uploads,
// inline code) plus a code block. Kept as a shared constant so the content migration can build
// the very same editor config when it converts Markdown to Lexical.
export const postBodyFeatures: NonNullable<LexicalEditorProps['features']> = ({
  defaultFeatures,
}) => [...defaultFeatures, BlocksFeature({ blocks: [CodeBlock()] })];

export const postBodyEditor = lexicalEditor({ features: postBodyFeatures });
