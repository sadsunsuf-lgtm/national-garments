import type { MetadataRoute } from 'next'
import { getSiteUrl, isIndexingAllowed } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) {
    // Free preview link: keep it out of Google and Bing until the real domain is live.
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  const siteUrl = getSiteUrl()
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/account', '/checkout', '/orders/', '/api/', '/auth/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
