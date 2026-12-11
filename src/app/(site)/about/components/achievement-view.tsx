'use client';

import { cn } from '@/lib/utils';
import { ViewAnimation } from '@/providers/view-animation';
import { Section } from '@/components/common/section';
import { CmsImage } from '@/components/common/cms-image';
import type { Certificate } from '@/lib/content/types';
import useNextBlurhash from 'use-next-blurhash';
import Autoplay from 'embla-carousel-autoplay';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';

// Credential ID and a Verify link, each only when the certificate has one.
const CredentialDetails = ({ item, className }: { item: Certificate; className?: string }) => {
  if (!item.credentialId && !item.credentialUrl) return null;
  return (
    <div
      className={cn(
        'text-muted-foreground flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs',
        className,
      )}
    >
      {item.credentialId && <span className="break-all">ID: {item.credentialId}</span>}
      {item.credentialUrl && (
        <a
          href={item.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Verify ${item.title}`}
          className="text-foreground underline underline-offset-4"
        >
          Verify
        </a>
      )}
    </div>
  );
};

type AchievementViewProps = {
  certificates: Certificate[];
};

const AchievementView = ({ certificates }: AchievementViewProps) => {
  const [blurDataUrl] = useNextBlurhash('LDP?]y~q00jZ4o?aIUWB00soxuR*');

  return (
    <Section className="!border-r-0 !border-b-0">
      <ViewAnimation
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        delay={0.04}
        viewport={{ once: true }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-dashed flex h-full w-full flex-col border-b p-6 md:aspect-square md:border-r md:border-b-0 md:p-10">
            <div className="sticky top-28">
              <h2 className="font-mono text-3xl font-medium sm:text-4xl md:text-5xl">
                Certificates
              </h2>

              <p className="prose mt-4">
                An ambitious scholar and lifelong learner, dedicated to the pursuit of personal and
                academic achievement.
              </p>
            </div>
          </div>

          {/* Desktop: Grid layout */}
          <div className="hidden w-full columns-2 gap-0 !border-b-0 last:border-r md:block">
            {certificates.map((item) => (
              <div
                className="group relative flex h-auto w-full break-inside-avoid flex-col"
                key={item.slug}
              >
                <div className="bg-dashed flex justify-center object-none p-6">
                  {item.image && (
                    <CmsImage
                      media={item.image}
                      blurDataURL={blurDataUrl}
                      className="can-hover:grayscale can-hover:group-hover:grayscale-0 h-auto w-full transition-[transform,filter,box-shadow] duration-200 ease-out group-hover:scale-101 group-hover:rotate-3 group-hover:shadow-md"
                    />
                  )}
                </div>

                <div className="z-10 flex w-full flex-col justify-center p-4 text-center transition-colors duration-200 group-hover:bg-white">
                  <span className="w-full text-center text-sm break-words">{item.title}</span>
                  <CredentialDetails item={item} className="mt-1" />
                </div>
              </div>
            ))}
          </div>

          {/* Mobile: Carousel layout */}
          <div className="block w-full px-6 py-8 md:hidden">
            <Carousel
              opts={{
                align: 'start',
                loop: true,
              }}
              plugins={[
                Autoplay({
                  delay: 4000,
                  stopOnInteraction: true,
                  stopOnMouseEnter: true,
                }),
              ]}
              className="w-full"
            >
              <CarouselContent className="-ml-2">
                {certificates.map((item) => (
                  <CarouselItem key={item.slug} className="basis-[85%] pl-2">
                    <div className="group relative flex h-full w-full flex-col">
                      <div className="bg-dashed flex h-full items-center justify-center rounded-lg p-4">
                        {item.image && (
                          <CmsImage
                            media={item.image}
                            blurDataURL={blurDataUrl}
                            className="h-auto w-full rounded object-contain"
                          />
                        )}
                      </div>

                      <div className="flex w-full flex-col justify-center py-3 text-center">
                        <span className="w-full text-center text-sm font-medium break-words">
                          {item.title}
                        </span>
                        <CredentialDetails item={item} className="mt-1" />
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex justify-center gap-2">
                <CarouselPrevious className="static translate-y-0" />
                <CarouselNext className="static translate-y-0" />
              </div>
            </Carousel>
          </div>
        </div>
      </ViewAnimation>
    </Section>
  );
};

export default AchievementView;
