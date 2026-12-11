import HeroSection from '@/components/common/hero-section';
import { Section } from '@/components/common/section';
import { ViewAnimation } from '@/providers/view-animation';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { getPageCopy, getSiteSettings } from '@/lib/content';
import { pageMetadataFor } from '@/lib/seo';

export const generateMetadata = () => pageMetadataFor('contact', '/contact');

export default async function Contact() {
  const [copy, { contactLinks }] = await Promise.all([getPageCopy('contact'), getSiteSettings()]);

  return (
    <>
      <HeroSection title={copy.heroTitle} description={copy.heroDescription} />

      <Section>
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.08}
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2"
        >
          {contactLinks.length === 0 && (
            <p className="text-muted-foreground text-sm">No contact links yet.</p>
          )}
          {contactLinks.length > 0 &&
            contactLinks.map(
              (item) =>
                item.url && (
                  <Link
                    target="_blank"
                    href={item.url}
                    className="group hover:bg-dashed flex min-w-0 items-center justify-between gap-4 border border-neutral-200/50 p-6 transition-colors duration-150"
                    key={item.name}
                  >
                    <div className="w-fit min-w-0 p-1 px-2 break-words transition-colors duration-150 group-hover:bg-white">
                      {item.name}
                    </div>

                    <ArrowUpRight className="text-muted-foreground shrink-0 -translate-x-1 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                ),
            )}
        </ViewAnimation>
      </Section>
    </>
  );
}
