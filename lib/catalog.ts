import { prisma } from './prisma'

export interface CatalogFilterParams {
  brand?: string
  category?: string
  size?: string
  q?: string
  sort?: string
  featuredOnly?: boolean
}

export async function getCatalogData(filters: CatalogFilterParams = {}) {
  const { brand, category, size, q, sort = 'featured', featuredOnly = false } = filters

  const where: Record<string, unknown> = {
    isActive: true,
    ...(featuredOnly ? { isFeatured: true } : {}),
    ...(brand ? { brand: { slug: brand } } : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(size
      ? {
          variants: {
            some: {
              size,
              stock: { gt: 0 },
            },
          },
        }
      : {}),
    ...(q?.trim()
      ? {
          OR: [
            // Postgres "contains" is case-sensitive, so ask for case-insensitive search.
            { title: { contains: q.trim(), mode: 'insensitive' } },
            { description: { contains: q.trim(), mode: 'insensitive' } },
            { fabric: { contains: q.trim(), mode: 'insensitive' } },
            { brand: { name: { contains: q.trim(), mode: 'insensitive' } } },
          ],
        }
      : {}),
  }

  let orderBy: Record<string, 'asc' | 'desc'>[] = [{ isFeatured: 'desc' }, { createdAt: 'desc' }]
  if (sort === 'price-asc') {
    orderBy = [{ pricePkr: 'asc' }]
  } else if (sort === 'price-desc') {
    orderBy = [{ pricePkr: 'desc' }]
  } else if (sort === 'newest') {
    orderBy = [{ createdAt: 'desc' }]
  }

  const [products, brands, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        brand: true,
        category: true,
        variants: {
          orderBy: { sku: 'asc' },
        },
      },
      orderBy,
    }),
    prisma.brand.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    }),
  ])

  return { products, brands, categories }
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      variants: {
        orderBy: { sku: 'asc' },
      },
    },
  })
}

// Sizes that are in stock on active products, smallest first (for the size filter).
export async function getAvailableSizes() {
  const rows = await prisma.productVariant.findMany({
    where: { stock: { gt: 0 }, product: { isActive: true } },
    select: { size: true },
    distinct: ['size'],
  })
  return rows
    .map((r) => r.size)
    .sort((a, b) => {
      const na = Number(a)
      const nb = Number(b)
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb
      return a.localeCompare(b)
    })
}
