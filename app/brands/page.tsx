import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, ArrowRight } from 'lucide-react'
import { getCatalogData } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Our brands',
  description: 'Baby Flora by National for girls and National Garments for boys.',
  alternates: { canonical: '/brands' },
}

async function BrandsListContent() {
  const { brands } = await getCatalogData()

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
          Our Brands
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-stone-950 sm:text-4xl">
          Baby Flora &amp; National Garments
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Baby Flora for girls and National Garments for boys.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {brands.map((brand) => (
          <article
            key={brand.id}
            className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {brand.originCity && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-800">
                    <MapPin className="h-3.5 w-3.5 text-[#0F4C3A]" aria-hidden="true" />
                    {brand.originCity}, Pakistan
                  </span>
                )}
              </div>

              <h2 className="mt-4 font-serif text-2xl font-bold text-stone-950">
                {brand.name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#0F4C3A]">{brand.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {brand.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
              <span className="text-xs font-semibold text-stone-600">
                {brand._count.products} active listings
              </span>
              <Link
                href={`/shop?brand=${brand.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
              >
                <span>Shop Brand</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export default function BrandsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
          Loading brands...
        </div>
      }
    >
      <BrandsListContent />
    </Suspense>
  )
}
