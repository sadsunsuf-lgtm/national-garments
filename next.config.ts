import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Lets you open the dev site from your phone on the same Wi-Fi
  // (e.g. http://192.168.1.37:3001). Only used by `npm run dev`.
  allowedDevOrigins: ['192.168.1.37', '192.168.1.*', '192.168.0.*'],
  images: {
    // Product photos are resized and served as WebP/AVIF automatically.
    formats: ['image/avif', 'image/webp'],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
