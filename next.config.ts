import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Send these visitors the title and page address inside <head> from the start.
  // Google ignores a page's canonical address anywhere else. This is Next.js's
  // own list of bots with Googlebot added.
  htmlLimitedBots:
    /Googlebot|[\w-]-Google|Google-[\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i,
  // Cache Components / partial prerendering are off: Cloudflare (OpenNext)
  // does not fully support them yet. Every page is rendered fresh per visit.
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
