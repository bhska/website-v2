import type {
  MediaRef,
  RichTextBlockNode,
  RichTextDocument,
  RichTextInlineNode,
  RichTextListItemNode,
  RichTextListNode,
} from './types';

// Maps Payload's Lexical editor JSON to the plain RichTextDocument the site renders. Only the
// node kinds the editor can produce are handled; anything else is dropped rather than guessed at.
// The editors (src/lib/payload/editor.ts) leave out checklists and links to other documents, the
// two things in Payload's default editor this mapper has no representation for.
// Plain data in, plain data out: no Payload imports, so it is easy to test.

type LexicalNode = {
  type: string;
  children?: LexicalNode[];
  [key: string]: any;
};

export type LexicalState = { root: LexicalNode } | null | undefined;

// An upload node holds the Media document when the read populated it (depth >= 1).
export type MediaDoc = {
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

export const toMediaRef = (value: unknown): MediaRef | undefined => {
  if (!value || typeof value !== 'object') return undefined;
  const doc = value as MediaDoc;
  if (!doc.url) return undefined;
  return {
    src: doc.url,
    alt: doc.alt ?? '',
    ...(doc.width ? { width: doc.width } : {}),
    ...(doc.height ? { height: doc.height } : {}),
  };
};

const inlineNodes = (nodes: LexicalNode[] | undefined): RichTextInlineNode[] =>
  (nodes ?? []).flatMap((node): RichTextInlineNode[] => {
    switch (node.type) {
      case 'text':
        return [{ type: 'text', text: String(node.text ?? ''), format: Number(node.format) || 0 }];
      case 'linebreak':
        return [{ type: 'linebreak' }];
      case 'tab':
        return [{ type: 'text', text: '\t', format: 0 }];
      case 'link':
      case 'autolink': {
        const url = node.fields?.url;
        const children = inlineNodes(node.children).filter(
          (child): child is Extract<RichTextInlineNode, { type: 'text' | 'linebreak' }> =>
            child.type !== 'link',
        );
        // Without a usable URL the label is still worth showing.
        if (typeof url !== 'string' || url === '') return children;
        return [{ type: 'link', url, newTab: Boolean(node.fields?.newTab), children }];
      }
      default:
        return [];
    }
  });

const listItems = (list: LexicalNode): RichTextListItemNode[] =>
  (list.children ?? [])
    .filter((item) => item.type === 'listitem')
    .map((item) => ({
      type: 'listitem',
      children: (item.children ?? []).flatMap((child): RichTextListItemNode['children'] =>
        child.type === 'list' ? [toList(child)] : inlineNodes([child]),
      ),
    }));

const toList = (node: LexicalNode): RichTextListNode => ({
  type: 'list',
  listType: node.listType === 'number' ? 'number' : 'bullet',
  start: Number(node.start) || 1,
  children: listItems(node),
});

const blockNodes = (nodes: LexicalNode[] | undefined): RichTextBlockNode[] =>
  (nodes ?? []).flatMap((node): RichTextBlockNode[] => {
    switch (node.type) {
      case 'paragraph':
        return [{ type: 'paragraph', children: inlineNodes(node.children) }];
      case 'heading': {
        const tag = typeof node.tag === 'string' && /^h[1-6]$/.test(node.tag) ? node.tag : 'h2';
        return [{ type: 'heading', tag: tag as 'h1', children: inlineNodes(node.children) }];
      }
      case 'list':
        return [toList(node)];
      case 'quote':
        return [{ type: 'quote', children: inlineNodes(node.children) }];
      case 'horizontalrule':
        return [{ type: 'horizontalrule' }];
      case 'upload': {
        const image = toMediaRef(node.value);
        return image ? [{ type: 'image', image }] : [];
      }
      case 'block': {
        // The only block the post editor offers is the code block (src/lib/payload/editor.ts).
        if (node.fields?.blockType !== 'Code') return [];
        return [
          {
            type: 'code',
            language: String(node.fields.language ?? ''),
            code: String(node.fields.code ?? ''),
          },
        ];
      }
      default:
        return [];
    }
  });

export const toRichTextDocument = (state: LexicalState): RichTextDocument => ({
  root: { type: 'root', children: blockNodes(state?.root?.children) },
});
