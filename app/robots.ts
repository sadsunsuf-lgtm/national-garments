import type { MetadataRoute } from 'next'
import { getSiteUrl, isIndexingAllowed } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) {
    // Indexing is switched off: keep Google and Bing out.
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  const siteUrl = getSiteUrl()
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/account', '/checkout', '/orders/confirmation', '/api/', '/auth/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
