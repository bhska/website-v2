// Raw content for the local adapter. Only `../local.ts` and the content scripts may import this.
//
// The Uses page starts from the technologies listed across the works. The seed script writes
// this list to Payload once (by name, never overwriting an edit), and the local adapter serves
// it as is.
import { normaliseTechName } from './tech-names';
import { works } from './works';

export type UsesSeedItem = { name: string; category: string; order: number };

// Display order of the groups on the page.
const CATEGORIES = ['Languages', 'Frameworks', 'Databases', 'Tools', 'Drones'] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_OF: Record<string, Category> = {
  TypeScript: 'Languages',
  JavaScript: 'Languages',
  Dart: 'Languages',
  Python: 'Languages',
  HTML: 'Languages',

  'Next.js': 'Frameworks',
  React: 'Frameworks',
  Hono: 'Frameworks',
  Vite: 'Frameworks',
  Expo: 'Frameworks',
  'React Native': 'Frameworks',
  Flutter: 'Frameworks',
  'Create-React-App': 'Frameworks',
  TailwindCSS: 'Frameworks',
  'Shadcn UI': 'Frameworks',
  'Material-UI': 'Frameworks',
  AntDesign: 'Frameworks',
  Motion: 'Frameworks',
  WordPress: 'Frameworks',
  'Node.js': 'Frameworks',
  Express: 'Frameworks',
  'Bricks Editor': 'Frameworks',
  Bun: 'Frameworks',

  Supabase: 'Databases',
  Firebase: 'Databases',
  RealtimeDB: 'Databases',
  Airtable: 'Databases',
  PostgreSQL: 'Databases',
  DrizzleORM: 'Databases',
  PrismaORM: 'Databases',
  Redis: 'Databases',

  Figma: 'Tools',
  Vercel: 'Tools',
  Turborepo: 'Tools',
  Docker: 'Tools',
  OpenAI: 'Tools',
  Stripe: 'Tools',
  'Cloud Functions': 'Tools',
  Chatwoot: 'Tools',
  'WhatsApp Business API': 'Tools',

  'Ardupilot & PX4': 'Drones',
  MissionPlanner: 'Drones',
  Pixhawk: 'Drones',
};

// Entries in a tech stack that describe the work rather than name a technology.
const NOT_A_TECHNOLOGY = new Set(['Custom Modifications']);

// A technology with no entry above is a tool.
const categoryOf = (name: string): Category => CATEGORY_OF[name] ?? 'Tools';

const distinctTechNames = (): string[] => {
  const names = new Set<string>();
  for (const work of works) {
    for (const raw of work.techStack ?? []) {
      const name = normaliseTechName(raw);
      if (name && !NOT_A_TECHNOLOGY.has(name)) names.add(name);
    }
  }
  return [...names];
};

export const usesItems: UsesSeedItem[] = distinctTechNames()
  .map((name) => ({ name, category: categoryOf(name) }))
  .sort(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) ||
      a.name.localeCompare(b.name),
  )
  .map((item, order) => ({ ...item, order }));
