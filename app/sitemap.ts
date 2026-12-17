import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { getSiteUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
    orderBy: { slug: 'asc' },
  })
  return [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/shop?category=girls`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/shop?category=boys`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/brands`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/orders/track`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/contact`, changeFrequency: 'yearly', priority: 0.4 },
    ...products.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]
}
