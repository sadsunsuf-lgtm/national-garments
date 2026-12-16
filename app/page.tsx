import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Shirt, Sparkles } from 'lucide-react'
import { getCatalogData } from '@/lib/catalog'
import { ProductCard } from '@/components/product-card'

const SECTIONS = [
  {
    slug: 'girls',
    title: 'Girls (Baby Flora)',
    image: '/images/kids/girls/baby-flora-02.jpg',
  },
  {
    slug: 'boys',
    title: 'Boys',
    image: '/images/kids/boys/boys-07.jpg',
  },
]

async function SectionProducts({ category, title }: { category: string; title: string }) {
  const { products } = await getCatalogData({ category, featuredOnly: true })
  if (products.length === 0) return null

  return (
    <section aria-labelledby={`${category}-heading`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id={`${category}-heading`} className="font-serif text-2xl font-bold text-stone-950 sm:text-3xl">
          {title}
        </h2>
        <Link
          href={`/shop?category=${category}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C3A] hover:underline"
        >
          <span>View all</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-br from-[#FAF8F5] via-[#F3EFE8] to-[#E8E0D2]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F4C3A] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kids&apos; clothing for girls &amp; boys</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight text-stone-950 sm:text-5xl">
              Pretty Outfits for Girls &amp; Smart Suits for Boys
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg">
              Shop the Baby Flora collection for girls, and kurta shalwar and waistcoat sets for boys from
              National Garments. All prices are in Pakistani Rupees.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/shop?category=girls"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C3A] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0B3A2C]"
              >
                <span>Shop Girls (Baby Flora)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/shop?category=boys"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-400 bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-50"
              >
                <span>Shop Boys</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 border-t border-stone-300/70 pt-6 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Shirt className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C3A]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-stone-950">Girls: Rs. 1,400 – Rs. 1,600</p>
                  <p className="text-xs text-stone-600">Sizes 18–22: Rs. 1,400 · Sizes 24–28: Rs. 1,600</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shirt className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C3A]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-stone-950">Boys: Rs. 2,000</p>
                  <p className="text-xs text-stone-600">Same price for every size</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto grid max-w-md grid-cols-2 gap-4">
              {SECTIONS.map((section, i) => (
                <Link
                  key={section.slug}
                  href={`/shop?category=${section.slug}`}
                  className={`overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md transition hover:-translate-y-0.5 ${
                    i === 1 ? 'mt-6' : ''
                  }`}
                >
                  <Image
                    src={section.image}
                    alt={`${section.title} collection`}
                    width={360}
                    height={480}
                    priority
                    sizes="(min-width: 1024px) 220px, 45vw"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                  <p className="px-3 py-2 text-center text-sm font-semibold text-stone-900">
                    {section.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
            Loading collections...
          </div>
        }
      >
        <SectionProducts category="girls" title="Girls (Baby Flora)" />
        <SectionProducts category="boys" title="Boys" />
      </Suspense>
    </div>
  )
}
