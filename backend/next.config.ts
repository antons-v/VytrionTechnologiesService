import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma (and bcryptjs) must NOT be bundled by webpack on Vercel — they rely
  // on native binaries that only work when loaded from node_modules at runtime.
  // geoip-lite reads its .dat data files from node_modules at runtime, so it
  // must stay external (un-bundled) like Prisma.
  serverExternalPackages: ['@prisma/client', 'prisma', 'bcryptjs', 'geoip-lite'],

  compress: true,
  poweredByHeader: false,

  // Optimize image serving
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600, // 1 hour
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },

  // HTTP headers for performance
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // Long-lived cache for static assets
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
};

export default nextConfig;
