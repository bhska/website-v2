// A log of every edit the migration makes to the source content while importing it. It becomes
// scripts/migration-report.md, so the owner can review what was "tidied" and revert anything.

export type Change = {
  // Group in the report, for example 'Tech stack names'.
  rule: string;
  // The record the change applies to, for example 'Work: AI4CEO'.
  scope: string;
  before: string;
  after: string;
};

export class ChangeLog {
  readonly changes: Change[] = [];
  readonly notes: { scope: string; message: string }[] = [];

  /** Records a change, if the value is actually different. Returns `after` for chaining. */
  record<T extends string | number>(rule: string, scope: string, before: T, after: T): T {
    if (before !== after) {
      this.changes.push({ rule, scope, before: String(before), after: String(after) });
    }
    return after;
  }

  /** Something worth the owner's attention that the migration did not change. */
  note(scope: string, message: string) {
    this.notes.push({ scope, message });
  }
}

// Trims and collapses runs of whitespace.
export const tidyText = (log: ChangeLog, scope: string, value: string): string =>
  log.record('Whitespace trimmed or collapsed', scope, value, value.replace(/\s+/g, ' ').trim());

// Same name, different spelling. Each key is the spelling found in the content.
const TECH_NAMES: Record<string, string> = {
  Nextjs: 'Next.js',
  Typescript: 'TypeScript',
  Javascript: 'JavaScript',
};

export const tidyTechStack = (log: ChangeLog, scope: string, stack: string[]): string[] => {
  const result: string[] = [];
  for (const raw of stack) {
    const trimmed = tidyText(log, scope, raw);
    const name = log.record(
      'Tech stack names unified',
      scope,
      trimmed,
      Object.hasOwn(TECH_NAMES, trimmed) ? (TECH_NAMES[trimmed] as string) : trimmed,
    );
    if (result.includes(name)) {
      log.record('Duplicate tech stack entries removed', scope, name, '(removed)');
      continue;
    }
    result.push(name);
  }
  return result;
};

// '2025' -> 2025. Throws on anything that is not a whole number, so bad data is never imported.
export const toYear = (log: ChangeLog, scope: string, value: string | number): number => {
  // Number('') and Number('  ') are 0, a whole number, so blank text is rejected first.
  const year = typeof value === 'string' && value.trim() === '' ? Number.NaN : Number(value);
  if (!Number.isInteger(year)) throw new Error(`${scope}: "${value}" is not a whole year`);
  if (typeof value === 'string')
    log.record('Year converted from text to a number', scope, value, `${year}`);
  return year;
};
