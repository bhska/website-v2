// Lexical JSON for the plain paragraphs the local data holds (src/lib/content/local-data).
import type { RichTextDocument } from '@/lib/content/types';

const textNode = (text: string, format = 0) => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
});

export const toLexical = (document: RichTextDocument) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    // The local data holds paragraphs of plain or bold/italic text only.
    children: document.root.children.flatMap((paragraph) =>
      paragraph.type !== 'paragraph'
        ? []
        : [
            {
              type: 'paragraph',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              textFormat: 0,
              textStyle: '',
              children: paragraph.children.flatMap((node) =>
                node.type === 'text' ? [textNode(node.text, node.format)] : [],
              ),
            },
          ],
    ),
  },
});
