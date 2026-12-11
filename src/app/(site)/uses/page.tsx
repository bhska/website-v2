import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CmsImage } from '@/components/common/cms-image';
import HeroSection from '@/components/common/hero-section';
import { Section } from '@/components/common/section';
import { getPageCopy, listUsesItems } from '@/lib/content';
import type { UsesItem } from '@/lib/content/types';
import { pageMetadataFor } from '@/lib/seo';
import { ViewAnimation } from '@/providers/view-animation';

export const generateMetadata = async (): Promise<Metadata> => {
  const metadata = await pageMetadataFor('uses', '/uses');
  // An empty page stays out of search results until it has items.
  return (await listUsesItems()).length > 0 ? metadata : { ...metadata, robots: { index: false } };
};

// Groups keep the order their first item has in the list (items arrive sorted by `order`).
const groupByCategory = (items: UsesItem[]) => {
  const groups = new Map<string, UsesItem[]>();
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  return [...groups.entries()];
};

const UsesEntry = ({ item }: { item: UsesItem }) => {
  const content = (
    <>
      {item.image && (
        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border bg-neutral-200/40">
          <CmsImage media={item.image} fill sizes="40px" className="object-contain p-1" />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <span className="font-mono text-sm font-medium">{item.name}</span>
        {item.description && (
          <span className="text-muted-foreground text-xs text-pretty">{item.description}</span>
        )}
      </div>
    </>
  );

  return item.url ? (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group hover:bg-dashed flex flex-1 items-start gap-3 border border-neutral-200/50 p-3 transition-colors duration-150"
    >
      {content}
      <ArrowUpRight className="text-muted-foreground ml-auto size-4 shrink-0 -translate-x-1 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
    </a>
  ) : (
    <div className="flex flex-1 items-start gap-3 border border-neutral-200/50 p-3">{content}</div>
  );
};

export default async function Uses() {
  const [copy, items] = await Promise.all([getPageCopy('uses'), listUsesItems()]);

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      {items.length > 0 && (
        <Section>
          <div className="divide-y">
            {groupByCategory(items).map(([category, entries], index) => (
              <ViewAnimation
                key={category}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                delay={Math.min(index, 5) * 0.05}
                viewport={{ once: true }}
                className="grid grid-cols-1 gap-4 p-6 md:grid-cols-[10rem_1fr] md:p-8"
              >
                <h2 className="font-mono text-lg font-medium">{category}</h2>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {entries.map((item) => (
                    <li key={item.slug} className="flex">
                      <UsesEntry item={item} />
                    </li>
                  ))}
                </ul>
              </ViewAnimation>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
