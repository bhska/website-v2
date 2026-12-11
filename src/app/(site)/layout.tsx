import type React from 'react';
import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';
import { draftMode } from 'next/headers';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { JsonLd } from '@/components/common/json-ld';
import { LivePreviewRefresh } from '@/components/common/live-preview-refresh';
import { Toaster } from '@/components/ui/sonner';
import { Analytics } from '@vercel/analytics/react';
import { getSiteSettings } from '@/lib/content';
import type { SiteSettings } from '@/lib/content/types';
import { getServerURL } from '@/lib/payload/server-url';
import { siteURL } from '@/resources';
import { absoluteUrl, PERSON_ID, SITE_TITLE_SUFFIX } from '@/lib/seo';
import { SpeedInsights } from '@vercel/speed-insights/next';

import { OpenObserveRum } from '@/providers/openobserve-rum';

import '@/assets/styles/globals.css';

// Same family and weight range (300-900) as the previous Google Fonts <link>.
// Mono and serif tokens also resolve to Figtree, see config.css.
const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});

export const generateMetadata = async (): Promise<Metadata> => {
  const { person, seo } = await getSiteSettings();

  return {
    metadataBase: new URL(siteURL),
    // Only the Googlebot preview limits. A plain `index, follow` robots tag would
    // duplicate the noindex tag Next.js adds on the 404 page.
    robots: {
      googleBot: { 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    title: {
      default: person.name,
      template: `%s · ${SITE_TITLE_SUFFIX}`,
    },
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: `${SITE_TITLE_SUFFIX}'s Portfolio`,
      locale: 'en_US',
      type: 'website',
      images: [{ url: '/api/og', width: 1200, height: 630, alt: person.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: ['/api/og'],
    },
  };
};

const buildSiteJsonLd = ({ person, contactLinks }: SiteSettings) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: person.name,
      url: siteURL,
      jobTitle: person.role,
      image: absoluteUrl(person.avatar.src),
      sameAs: contactLinks.map((item) => item.url).filter((url) => url.startsWith('https://')),
    },
    {
      '@type': 'WebSite',
      '@id': `${siteURL}/#website`,
      url: siteURL,
      name: person.name,
      inLanguage: 'en',
      publisher: { '@id': PERSON_ID },
    },
  ],
});

// `draftMode()` throws where there is no request (static generation), and a build is never a preview.
const isDraftMode = async () => {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const draft = await isDraftMode();

  return (
    <html
      lang="en"
      dir="ltr"
      prefix="og: http://ogp.me/ns# fb: http://ogp.me/ns/fb#"
      className={figtree.variable}
      suppressHydrationWarning
    >
      <body className="bg-backdrop flex min-h-dvh flex-col overflow-x-hidden font-sans antialiased">
        <JsonLd data={buildSiteJsonLd(settings)} />
        <Header navigation={settings.navigation} />
        <div className="bg-backdrop/90 fixed top-0 right-0 left-0 z-40 mx-auto h-[53px] border-b sm:h-[73px]" />
        <div className="h-[53px] sm:h-[73px]" />
        <main className="flex flex-1 flex-col divide-y sm:border-b">
          {children}
          {/* Carries the container's side borders down to the footer on short pages.
              -mt-px lets main's bottom border overlap the last divider when it has no height. */}
          <div aria-hidden className="-mt-px flex-1">
            <div className="container mx-auto h-full max-w-5xl sm:border-x" />
          </div>
        </main>
        <Footer />
        <Toaster />
        {draft ? <LivePreviewRefresh serverURL={getServerURL()} /> : null}
        <Analytics />
        <SpeedInsights />
        <OpenObserveRum />
      </body>
    </html>
  );
}
