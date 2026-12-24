import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCatalogData, getProductBySlug } from '@/lib/catalog'
import { parseImagesJson } from '@/lib/format'
import { ProductDetailClient } from '@/components/product-detail-client'
import { ProductCard } from '@/components/product-card'
import { productJsonLd } from '@/lib/product-json-ld'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product || !product.isActive) return { title: 'Product not found' }
  const image = parseImagesJson(product.imagesJson)[0]
  const description = `${product.title} by ${product.brand.name}. ${product.description}`.slice(0, 200)
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: 'website',
      title: `${product.title} | National Garments`,
      description,
      url: `/products/${product.slug}`,
      images: image ? [{ url: image, alt: product.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | National Garments`,
      description,
      images: image ? [image] : undefined,
    },
  }
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product || !product.isActive) {
    notFound()
  }

  const { products: relatedAll } = await getCatalogData({
    category: product.category.slug,
  })
  const related = relatedAll.filter((p) => p.id !== product.id).slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: productJsonLd(product) }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-stone-600">
        <Link href="/" className="hover:text-stone-950 hover:underline">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop" className="hover:text-stone-950 hover:underline">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="hover:text-stone-950 hover:underline"
        >
          {product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-stone-900">{product.title}</span>
      </nav>

      <ProductDetailClient
        product={{
          id: product.id,
          slug: product.slug,
          title: product.title,
          description: product.description,
          fabric: product.fabric,
          pieceCount: product.pieceCount,
          careInstructions: product.careInstructions,
          pricePkr: product.pricePkr,
          compareAtPkr: product.compareAtPkr,
          isPlaceholder: product.isPlaceholder,
          images: parseImagesJson(product.imagesJson),
          brand: {
            name: product.brand.name,
            slug: product.brand.slug,
            originCity: product.brand.originCity,
          },
          category: {
            name: product.category.name,
            slug: product.category.slug,
          },
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            stock: v.stock,
            priceOverridePkr: v.priceOverridePkr,
          })),
        }}
      />

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-16 border-t border-stone-200 pt-10">
          <h2 id="related-heading" className="font-serif text-2xl font-bold text-stone-950">
            More in {product.category.name}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
          Loading garment details...
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  )
}
