import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { parseImagesJson } from '@/lib/format'
import { ProductForm } from '@/components/admin/product-form'

export const metadata: Metadata = { title: 'Edit item', robots: { index: false } }

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession()
  if (!session?.user) redirect(`/auth/login?callbackUrl=/admin/products/${encodeURIComponent(id)}`)
  if (session.user.role !== 'ADMIN') redirect('/admin')

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      variants: { orderBy: { sku: 'asc' } },
      _count: { select: { orderItems: true } },
    },
  })
  if (!product) notFound()

  return (
    <ProductForm
      key={product.updatedAt.toISOString()}
      product={{
        id: product.id,
        slug: product.slug,
        section: product.category.slug === 'girls' ? 'girls' : 'boys',
        title: product.title,
        description: product.description,
        fabric: product.fabric,
        careInstructions: product.careInstructions,
        discountPkr: product.compareAtPkr ? Math.max(0, product.compareAtPkr - product.pricePkr) : 0,
        isActive: product.isActive,
        isFeatured: product.isFeatured,
        canDelete: product.origin === 'ADMIN' && product._count.orderItems === 0,
        photos: parseImagesJson(product.imagesJson),
        variants: product.variants.map((v) => ({
          id: v.id,
          size: v.size,
          colorName: v.colorName,
          colorHex: v.colorHex,
          stock: v.stock,
          pricePkr: v.priceOverridePkr ?? product.pricePkr,
        })),
      }}
    />
  )
}
