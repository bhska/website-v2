import HeroSection from '@/components/common/hero-section';
import { Section } from '@/components/common/section';
import { ViewAnimation } from '@/providers/view-animation';
import { contact } from '@/resources';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Get in touch with Azra Muhammad Bhaskarogra for collaborations, inquiries or a friendly chat. Find him on LinkedIn, GitHub, X, Instagram or by email.',
  path: '/contact',
});

export default function Contact() {
  return (
    <>
      <HeroSection
        title="Contact"
        description="A digital conduit facilitating seamless discourse, collaboration overtures, and exchanges of inventive ideations—bridging connections beyond mere keystrokes."
      />

      <Section>
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.08}
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2"
        >
          {contact.length > 0 &&
            contact.map(
              (item) =>
                item.link && (
                  <Link
                    target="_blank"
                    href={item.link}
                    className="group hover:bg-dashed flex items-center justify-between border border-neutral-200/50 p-6 transition-colors duration-150"
                    key={item.name}
                  >
                    <div className="w-fit p-1 px-2 transition-colors duration-150 group-hover:bg-white">
                      {item.name}
                    </div>

                    <ArrowUpRight className="text-muted-foreground -translate-x-1 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                ),
            )}
        </ViewAnimation>
      </Section>
    </>
  );
}
