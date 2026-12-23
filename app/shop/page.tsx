import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAvailableSizes, getCatalogData } from '@/lib/catalog'
import { ProductCard } from '@/components/product-card'

interface ShopSearchParams {
  brand?: string
  category?: string
  size?: string
  q?: string
  sort?: string
}

// The words Google shows for the shop and for the girls' and boys' sections.
// Filtered and sorted views point to the plain section, so they are not listed twice.
const SECTION_SEO: Record<string, { title: string; description: string }> = {
  girls: {
    title: "Girls' frocks and outfits (Baby Flora)",
    description:
      "Baby Flora girls' frocks and sets in Pakistan. See the sizes, colours and prices in PKR, and order online with Cash on Delivery.",
  },
  boys: {
    title: "Boys' kurta shalwar and waistcoat sets",
    description:
      "National Garments boys' kurta shalwar and waistcoat sets in Pakistan. See the sizes, colours and prices in PKR, and order online with Cash on Delivery.",
  },
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>
}): Promise<Metadata> {
  const { category } = await searchParams
  const section =
    typeof category === 'string' && Object.hasOwn(SECTION_SEO, category)
      ? SECTION_SEO[category]
      : undefined
  return {
    title: section?.title ?? "Shop kids' clothes online",
    description:
      section?.description ??
      "Shop kids' clothes online in Pakistan: girls' frocks and boys' kurta shalwar and waistcoat sets. Prices in PKR, Cash on Delivery.",
    alternates: { canonical: section ? `/shop?category=${category}` : '/shop' },
  }
}

async function ShopCatalogContent({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>
}) {
  const params = await searchParams
  const { products, brands, categories } = await getCatalogData({
    brand: params.brand,
    category: params.category,
    size: params.size,
    q: params.q,
    sort: params.sort,
  })

  const sizeOptions = await getAvailableSizes()
  const activeCategory = categories.find((c) => c.slug === params.category)
  const activeBrand = brands.find((b) => b.slug === params.brand)
  const hasFilters = Boolean(params.brand || params.category || params.size || params.q)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
          Kids&apos; Clothing · PKR
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-stone-950">
          {activeBrand
            ? activeBrand.name
            : activeCategory
              ? activeCategory.name
              : 'All Products'}
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          {activeBrand
            ? activeBrand.description
            : activeCategory
              ? activeCategory.description
              : 'Girls (Baby Flora) and Boys. Filter by section, brand or size.'}
        </p>
      </div>

      <form
        method="GET"
        action="/shop"
        className="mt-6 grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div>
          <label htmlFor="filter-q" className="block text-xs font-semibold text-stone-700">
            Search
          </label>
          <input
            id="filter-q"
            name="q"
            type="search"
            defaultValue={params.q ?? ''}
            placeholder="Frock, kurta, denim..."
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-stone-700">
            Category
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={params.category ?? ''}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-brand" className="block text-xs font-semibold text-stone-700">
            Brand
          </label>
          <select
            id="filter-brand"
            name="brand"
            defaultValue={params.brand ?? ''}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-size" className="block text-xs font-semibold text-stone-700">
            Size (In Stock)
          </label>
          <select
            id="filter-size"
            name="size"
            defaultValue={params.size ?? ''}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="">Any Size</option>
            {sizeOptions.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="block text-xs font-semibold text-stone-700">
            Sort By
          </label>
          <select
            id="filter-sort"
            name="sort"
            defaultValue={params.sort ?? 'featured'}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-[#0F4C3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B3A2C]"
          >
            Apply
          </button>
          {hasFilters && (
            <Link
              href="/shop"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-stone-700">
        <p>
          Showing <strong>{products.length}</strong> {products.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="mt-10 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            No matching outfits found
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Try clearing one of your filters or searching for another fabric or brand.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
          Loading catalog...
        </div>
      }
    >
      <ShopCatalogContent searchParams={searchParams} />
    </Suspense>
  )
}
