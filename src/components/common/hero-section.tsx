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
      <div className="bg-dashed flex min-h-40 flex-col justify-center p-6 sm:p-10 md:min-h-56">
        <h1 className="font-mono text-4xl font-medium break-words hyphens-auto sm:text-5xl">
          {title}
        </h1>

        <p className="prose mt-4 !w-full">{description}</p>
      </div>
    </Section>
  );
};

export default HeroSection;
