'use client';

import { DraftBadge } from '@/components/common/draft-badge';
import { Section } from '@/components/common/section';
import WorkCard from './work-item';
import type { Work } from '@/lib/content/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { ViewAnimation } from '@/providers/view-animation';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';

type WorkListProps = {
  works: Work[];
};

// A draft in Live Preview has no slug yet; its title stands in until it does.
const workKey = (work: Work) => work.slug || work.title;

const WorkListContent = ({ works }: WorkListProps) => {
  const searchParams = useSearchParams();
  // The slug; links made before work had slugs carried the title, so that still matches.
  const project = searchParams.get('project');
  const [value, setValue] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!project) return;
    const match = works.find((work) => work.slug === project || work.title === project);
    if (!match) return;

    setValue(workKey(match));
    // Let the accordion open before scrolling to it.
    const timeout = setTimeout(() => {
      document
        .getElementById(`work-${workKey(match)}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    return () => clearTimeout(timeout);
  }, [project, works]);

  return (
    <ViewAnimation
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      delay={0.08}
      viewport={{ once: true }}
    >
      <Section>
        <Accordion
          type="single"
          collapsible
          className="w-full"
          value={value}
          onValueChange={setValue}
        >
          {works.map((work) => (
            <AccordionItem value={workKey(work)} key={workKey(work)} id={`work-${workKey(work)}`}>
              <AccordionTrigger className="px-5 font-mono">
                <div className="flex w-full min-w-0 flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_12rem_7rem_3rem] md:gap-6">
                  <div className="min-w-0 break-words">
                    {work.title}
                    {work.draft && <DraftBadge className="ml-2 align-middle" />}
                  </div>
                  <div className="line-clamp-2 min-w-0 break-words" title={work.client}>
                    {work.client}
                  </div>
                  <div className="min-w-0 truncate" title={work.category}>
                    {work.category}
                  </div>
                  <div>{work.year}</div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <WorkCard data={work} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </ViewAnimation>
  );
};

const WorkList = ({ works }: WorkListProps) => {
  return (
    <Suspense
      fallback={
        <Section>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex flex-col gap-2 border-b px-5 py-4 md:grid md:grid-cols-[minmax(0,1fr)_12rem_7rem_3rem] md:gap-6"
              >
                <Skeleton className="h-5 w-2/3 md:w-full" />
                <Skeleton className="h-5 w-32 md:w-full" />
                <Skeleton className="h-5 w-24 md:w-full" />
                <Skeleton className="h-5 w-10" />
              </div>
            ))}
          </div>
        </Section>
      }
    >
      <WorkListContent works={works} />
    </Suspense>
  );
};

export default WorkList;
