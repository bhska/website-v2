import { Section } from './section';

interface HeroSectionProps {
  title: string;
  description: string;
}

// Above the fold: rendered visible in the server HTML, without a ViewAnimation
// wrapper that would SSR it at opacity 0 until hydration.
const HeroSection = ({ title, description }: HeroSectionProps) => {
  return (
    <Section>
      <div className="bg-dashed flex aspect-auto flex-col justify-center p-10 md:aspect-[16/3]">
        <h1 className="font-mono text-5xl font-medium">{title}</h1>

        <p className="prose mt-4 !w-full">{description}</p>
      </div>
    </Section>
  );
};

export default HeroSection;
