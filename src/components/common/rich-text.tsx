import {
  type RichTextDocument,
  type RichTextTextNode,
  TEXT_FORMAT_BOLD,
  TEXT_FORMAT_ITALIC,
} from '@/lib/content/types';

const TextNode = ({ node }: { node: RichTextTextNode }) => {
  let content = <>{node.text}</>;
  if (node.format & TEXT_FORMAT_BOLD) content = <strong>{content}</strong>;
  if (node.format & TEXT_FORMAT_ITALIC) content = <em>{content}</em>;
  return content;
};

// Renders a RichTextDocument without a wrapper element, so the caller controls the container.
export const RichText = ({ document }: { document: RichTextDocument }) => (
  <>
    {document.root.children.map((paragraph, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
      <p key={index} className="prose">
        {paragraph.children.map((node, nodeIndex) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static document, never reordered
          <TextNode key={nodeIndex} node={node} />
        ))}
      </p>
    ))}
  </>
);
