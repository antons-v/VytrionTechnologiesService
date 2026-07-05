import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,

  // Strip debug logging from production bundles (keeps console.error for real
  // failures). Removes ~110 console.* calls at build time without editing each
  // call site, so there's no risk of breaking one-line arrow callbacks.
  compiler: {
    removeConsole: { exclude: ['error'] },
  },
  env: {
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  },

  // Proxy API calls to the backend (both dev and production).
  // In production this avoids CORS and keeps API origin consistent.
  async rewrites() {
    const backendRoot =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') ||
      (process.env.NODE_ENV === 'production'
        ? 'https://vytrion-backend.vercel.app'
        : 'http://localhost:5000')
    return [
      {
        source: '/api/:path*',
        destination: `${backendRoot}/api/:path*`,
      },
    ]
  },

  // Optimize images → AVIF & WebP served automatically
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000, // 30 days — optimized images rarely change

    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },

  // Performance HTTP headers
  async headers() {
    return [
      {
        // Cache static assets for 1 year
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Light cache for pages
        source: '/((?!api).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=60, stale-while-revalidate=120',
          },
        ],
      },
    ]
  },
}

export default nextConfig
