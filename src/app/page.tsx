import Image from 'next/image';
import Link from 'next/link';
import { HighlightedWorks } from '@/components/sections/highlighted-works';
import { HomeGallery } from '@/components/sections/home-gallery';
import { SpotifySection } from '@/components/sections/spotify-section';
import { Section } from '@/components/common/section';
import ClickSpark from '@/components/animations/click-spark';
import { ViewAnimation } from '@/providers/view-animation';
import { galleryItems } from '@/configs/gallery';
import { home } from '@/resources';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: home.title,
  description: home.description,
  path: '/',
  absoluteTitle: true,
});

// The 3D gallery is expensive: never hand it more than this many items.
const MAX_GALLERY_ITEMS = 12;

export default function Home() {
  return (
    <>
      <ClickSpark sparkColor="#000" sparkSize={10} sparkRadius={15} sparkCount={8} duration={400} />

      <Section>
        {/* Above the fold: no ViewAnimation, so it is visible in the server HTML. */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Text Content */}
          <div className="flex flex-col justify-center gap-4 px-6 pt-8 md:col-span-8 md:px-8 md:pr-8">
            <h1 className="font-mono text-4xl font-medium md:text-5xl">
              Azra Muhammad Bhaskarogra
            </h1>

            <p className="prose text-muted-foreground">
              An inquisitive software artisan and digital conjurer, passionately immersed in the
              intricate symphony of codecraft, perpetually driven by a relentless quest for
              computational elegance and interactive ingenuity.
            </p>

            <Link
              href="/about"
              className="text-muted-foreground mt-2 w-fit cursor-pointer font-mono text-sm transition-colors duration-150 hover:text-black hover:underline"
            >
              Get to know more!
            </Link>
          </div>

          {/* Image Grid with Striped Background */}
          <div className="md:col-span-4">
            <div
              className="relative aspect-square overflow-hidden rounded-lg"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px',
              }}
            >
              <Image
                src="/images/me-square.webp"
                alt="Azra Muhammad Bhaskarogra"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
          </div>
        </div>
      </Section>

      <HighlightedWorks />

      <HomeGallery items={galleryItems.slice(0, MAX_GALLERY_ITEMS)} />

      <Section className="flex flex-col items-center gap-4 py-12">
        <ViewAnimation
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          delay={0.12}
          viewport={{ once: true }}
        >
          <div className="flex flex-col items-center gap-4">
            <span className="prose text-muted-foreground px-4 text-center text-sm">
              Feel free to reach out for collaborations, inquiries, or just a friendly chat!
            </span>
            <Link
              href="/contact"
              className="text-muted-foreground cursor-pointer font-mono text-sm transition-colors duration-150 hover:text-black hover:underline"
            >
              Get in Touch
            </Link>
          </div>
        </ViewAnimation>
      </Section>

      <SpotifySection />
    </>
  );
}
