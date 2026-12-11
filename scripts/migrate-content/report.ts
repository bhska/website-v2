import type { Change } from './changes';
import type { MediaResult } from './media';

export type ReportInput = {
  changes: Change[];
  notes: { scope: string; message: string }[];
  postWarnings: { post: string; message: string }[];
  mediaFailures: MediaResult[];
  // Records found in the source files, per collection.
  sourceCounts: Record<string, number>;
  imageCount: number;
};

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\n/g, ' ');

const groupBy = <T>(items: T[], key: (item: T) => string) => {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
  return groups;
};

// Describes what `bun scripts/migrate-content.ts` changed in the content while importing it.
// Everything here follows from the source files, so a re-run writes the same report.
export const renderReport = ({
  changes,
  notes,
  postWarnings,
  mediaFailures,
  sourceCounts,
  imageCount,
}: ReportInput) => {
  const lines: string[] = [
    '# Content migration report',
    '',
    'Written by `scripts/migrate-content.ts`. It lists every edit made to the content while it moved',
    'from the files in the repository to Payload, and a few things that look wrong but were left',
    'alone. Review it, and fix anything you disagree with in the admin.',
    '',
    '## What was imported',
    '',
    '| Collection | Records in the source |',
    '| --- | --- |',
    ...Object.entries(sourceCounts).map(([name, count]) => `| ${name} | ${count} |`),
    `| media (distinct images) | ${imageCount} |`,
    '| site-settings, page-copy | 1 each |',
    '',
    'Records whose images failed to import were skipped by the run and are still counted here.',
    '',
    '## Cleanup changes',
    '',
  ];

  if (changes.length === 0) lines.push('None.', '');
  for (const [rule, items] of groupBy(changes, (change) => change.rule)) {
    lines.push(
      `### ${rule} (${items.length})`,
      '',
      '| Record | Before | After |',
      '| --- | --- | --- |',
    );
    for (const change of items)
      lines.push(`| ${cell(change.scope)} | ${cell(change.before)} | ${cell(change.after)} |`);
    lines.push('');
  }

  lines.push('## Notes', '');
  if (notes.length === 0) lines.push('None.', '');
  for (const note of notes) lines.push(`- **${note.scope}**: ${note.message}`);
  if (notes.length > 0) lines.push('');

  lines.push('## Posts: MDX that did not convert', '');
  lines.push(
    postWarnings.length === 0
      ? 'Nothing was left unconverted.'
      : 'Details listed below were left as plain text.',
    '',
    'These MDX details are rewritten in every post on the way:',
    '',
    '- `{/* ... */}` comments (commented-out images) were dropped.',
    '- `<br/>` became a line break, and the extra paragraphs inside a numbered item became two line',
    '  breaks inside the item (Lexical list items hold inline content only). The site shows them as',
    '  separate paragraphs again.',
    '- `\\(` and `\\)` lost their backslashes, as MDX renders them.',
    '- Line breaks inside a paragraph became a space, as HTML shows them.',
    '',
  );
  for (const warning of postWarnings) lines.push(`- **${warning.post}**: ${warning.message}`);
  if (postWarnings.length > 0) lines.push('');

  lines.push('## Images that could not be imported', '');
  if (mediaFailures.length === 0) lines.push('None.', '');
  for (const failure of mediaFailures) lines.push(`- ${failure.source}: ${failure.error}`);

  return `${lines.join('\n').trimEnd()}\n`;
};
