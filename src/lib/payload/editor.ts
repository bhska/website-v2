import { BlocksFeature, CodeBlock, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import type { LexicalEditorProps } from '@payloadcms/richtext-lexical';

type FeaturesFn = Extract<
  NonNullable<LexicalEditorProps['features']>,
  (...args: never[]) => unknown
>;

// The default editor without the features the site cannot render (src/lib/content/lexical.ts
// maps the rest): checklists, whose checked state the document model has no place for,
// relationship blocks, which have no rendering on the site, and links to other documents,
// which need a route per collection. Links stay available as custom
// URLs. Used by the admin's default editor and as the base of the post body editor.
const UNRENDERED_FEATURES = new Set(['checklist', 'relationship', 'link']);

export const siteEditorFeatures: FeaturesFn = ({ defaultFeatures }) => [
  ...defaultFeatures.filter(({ key }) => !UNRENDERED_FEATURES.has(key)),
  LinkFeature({ enabledCollections: [] }),
];

// Post bodies get everything the site editor has (headings, lists, links, quotes, uploads,
// inline code) plus a code block. Kept as a shared constant so the content migration can build
// the very same editor config when it converts Markdown to Lexical.
export const postBodyFeatures: FeaturesFn = (args) => [
  ...siteEditorFeatures(args),
  BlocksFeature({ blocks: [CodeBlock()] }),
];

export const siteEditor = lexicalEditor({ features: siteEditorFeatures });
export const postBodyEditor = lexicalEditor({ features: postBodyFeatures });
