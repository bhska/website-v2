// Raw content for the local adapter. Only `../local.ts` and the content scripts may import this.

// Same name, different spelling. Each key is the spelling found in the work content, and the
// value is the name the migration stores (see scripts/migrate-content/changes.ts).
export const TECH_NAMES: Record<string, string> = {
  Nextjs: 'Next.js',
  Typescript: 'TypeScript',
  Javascript: 'JavaScript',
};

export const normaliseTechName = (raw: string): string => {
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  return Object.hasOwn(TECH_NAMES, trimmed) ? (TECH_NAMES[trimmed] as string) : trimmed;
};
