import { RichText } from '@/components/common/rich-text';
import { Section } from '@/components/common/section';
import { listExperiences } from '@/lib/content';
import ExpItem from './exp-item';

export const ExpList = async () => {
  const experiences = await listExperiences();

  return (
    <Section>
      {experiences.map((item) => (
        <ExpItem
          key={item.slug}
          status={item.status}
          period={item.period}
          position={item.layout}
          title={item.organization}
          description={<RichText document={item.description} />}
          image={item.logo}
          link={item.url}
          role={item.role}
        />
      ))}
    </Section>
  );
};
