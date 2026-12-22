import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseImagesJson } from '@/lib/format'

// A small list of every active product for the header search window.
// The shop has a few dozen products, so the browser loads this list once
// and filters it as the visitor types: results appear instantly and the
// database is asked only once.
export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: {
      slug: true,
      title: true,
      fabric: true,
      pricePkr: true,
      imagesJson: true,
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true } },
      variants: { select: { size: true, priceOverridePkr: true } },
    },
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
  })

  const items = products.map((p) => {
    const prices = p.variants.map((v) => v.priceOverridePkr ?? p.pricePkr)
    return {
      slug: p.slug,
      title: p.title,
      section: p.category.name,
      categorySlug: p.category.slug,
      brand: p.brand.name,
      fabric: p.fabric,
      minPrice: prices.length ? Math.min(...prices) : p.pricePkr,
      sizes: Array.from(new Set(p.variants.map((v) => v.size))),
      image: parseImagesJson(p.imagesJson)[0],
    }
  })

  return NextResponse.json(
    { items },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } }
  )
}
