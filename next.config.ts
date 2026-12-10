import type { NextConfig } from 'next';
import mdx from '@next/mdx';
import { REMOTE_IMAGE_HOSTS } from './src/lib/image-hosts';

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  output: 'standalone',
  experimental: {
    // The app will have two root layouts (the site and Payload's admin), so a 404 has no single
    // layout to render in. src/app/global-not-found.tsx renders the site's 404 instead.
    globalNotFound: true,
    optimizePackageImports: ['lucide-react', 'clsx', 'tailwind-merge'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({
      protocol: 'https' as const,
      hostname,
      port: '',
    })),
  },
  redirects: async () => [
    // /stack was a copy of /uses
    { source: '/stack', destination: '/uses', permanent: true },
  ],
  headers: async () => [
    {
      source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-DNS-Prefetch-Control',
          value: 'on',
        },
      ],
    },
  ],
};

export default withMDX(nextConfig);
