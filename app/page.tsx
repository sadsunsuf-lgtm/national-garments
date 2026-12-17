import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Banknote, Landmark, MessageCircle } from 'lucide-react'
import { getCatalogData } from '@/lib/catalog'
import { ProductCard } from '@/components/product-card'
import { STORE_INFO, isBankTransferReady } from '@/lib/store-info'
import { whatsappLink } from '@/components/whatsapp-button'

// Banner photos are cropped from the client's own product pictures
// (public/images/kids/...), with the catalogue text removed.
const ARCHES = [
  {
    src: '/images/hero/boys-purple.jpg',
    alt: 'Boy in a purple embroidered waistcoat with shalwar kameez',
    href: '/shop?category=boys',
    width: 413,
    height: 948,
  },
  {
    src: '/images/hero/girls-pink.jpg',
    alt: 'Girl in a pink Baby Flora frock with white trousers',
    href: '/shop?category=girls',
    width: 480,
    height: 998,
  },
  {
    src: '/images/hero/boys-navy.jpg',
    alt: 'Boy in a navy kurta with an embroidered waistcoat',
    href: '/shop?category=boys',
    width: 465,
    height: 1016,
  },
]

const COLLECTIONS = [
  {
    slug: 'girls',
    name: 'Baby Flora',
    audience: 'For girls',
    blurb: 'Frocks, denim sets and winter outfits in sizes 18 to 28.',
    price: 'Rs 1,400 to Rs 1,600',
    image: '/images/hero/girls-denim.jpg',
    imageAlt: 'Girl in a Baby Flora denim peplum set with a lace bow',
    imageWidth: 474,
    imageHeight: 753,
    tone: 'bg-petal',
    cta: 'Shop girls',
  },
  {
    slug: 'boys',
    name: 'National Garments',
    audience: 'For boys',
    blurb: 'Kurta shalwar and embroidered waistcoat sets for special occasions.',
    price: 'Rs 2,000 to Rs 2,200',
    image: '/images/hero/boys-brown.jpg',
    imageAlt: 'Boy in a brown waistcoat and kurta shalwar set',
    imageWidth: 461,
    imageHeight: 992,
    tone: 'bg-[#E4ECE6]',
    cta: 'Shop boys',
  },
]

async function SectionProducts({ category, title, linkText }: { category: string; title: string; linkText: string }) {
  const { products } = await getCatalogData({ category, featuredOnly: true })
  if (products.length === 0) return null

  return (
    <section aria-labelledby={`${category}-heading`} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/40 pb-4">
        <h2 id={`${category}-heading`} className="font-display text-3xl text-stone-950 sm:text-4xl">
          {title}
        </h2>
        <Link
          href={`/shop?category=${category}`}
          className="text-sm font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-emerald-brand"
        >
          {linkText}
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}

function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-night text-[#F4EEDF]">
      {/* Soft gold glow behind the arches */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/2 h-[46rem] w-[46rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,162,80,0.22),transparent_62%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-20">
        <div className="lg:col-span-5">
          <p className="font-display text-lg text-gold">National Garments &amp; Baby Flora</p>

          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.08] text-white sm:text-6xl lg:text-[4.1rem]">
            Dressed up for every family occasion
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#D9D3C3] sm:text-lg">
            Embroidered waistcoat and shalwar kameez sets for boys, and the Baby Flora collection for girls.
            Cash on delivery across Pakistan.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-full bg-gold px-8 py-3.5 text-[15px] font-semibold text-night shadow-[0_10px_30px_-10px_rgba(200,162,80,0.7)] transition hover:bg-[#D6B266] focus-visible:outline-gold"
            >
              Shop the collection
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-[#F4EEDF]/50 px-8 py-3.5 text-[15px] font-semibold text-white transition hover:border-gold hover:text-gold focus-visible:outline-gold"
            >
              Contact us
            </Link>
          </div>

          <dl className="mt-10 grid max-w-sm grid-cols-2 gap-6 border-t border-[#F4EEDF]/15 pt-6">
            <div>
              <dt className="text-sm text-[#B9B29F]">Girls, Baby Flora</dt>
              <dd className="mt-1 font-display text-xl text-white">from Rs 1,400</dd>
            </div>
            <div>
              <dt className="text-sm text-[#B9B29F]">Boys</dt>
              <dd className="mt-1 font-display text-xl text-white">from Rs 2,000</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="mx-auto flex max-w-2xl items-end justify-center gap-3 sm:gap-5">
            {ARCHES.map((arch, i) => {
              const isCenter = i === 1
              return (
                <Link
                  key={arch.src}
                  href={arch.href}
                  aria-label={arch.alt}
                  className={`arch-rise group relative block ${isCenter ? 'w-[38%]' : 'w-[29%]'}`}
                  style={{ animationDelay: `${150 + (isCenter ? 0 : i === 0 ? 180 : 320)}ms` }}
                >
                  {/* Gold outline that sits just outside the photo */}
                  <span
                    aria-hidden="true"
                    className="arch absolute -inset-2 border border-gold/70 transition group-hover:-inset-3 sm:-inset-2.5"
                  />
                  <span className={`arch relative block overflow-hidden bg-[#123F33] ${isCenter ? 'aspect-[3/5.2]' : 'aspect-[3/4.6]'}`}>
                    <Image
                      src={arch.src}
                      alt=""
                      width={arch.width}
                      height={arch.height}
                      priority={isCenter}
                      sizes="(min-width: 1024px) 260px, 36vw"
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]"
                    />
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="h-1.5 bg-[linear-gradient(90deg,transparent,#C8A250_20%,#E6D3A3_50%,#C8A250_80%,transparent)]" />
    </section>
  )
}

function Collections() {
  return (
    <section aria-labelledby="collections-heading" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <h2 id="collections-heading" className="sr-only">
        Collections
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.slug}
            href={`/shop?category=${c.slug}`}
            className={`group grid grid-cols-[1fr_auto] items-end gap-4 overflow-hidden rounded-[28px] ${c.tone} p-6 transition hover:shadow-[0_24px_50px_-30px_rgba(11,51,40,0.55)] sm:p-8`}
          >
            <div className="pb-2">
              <p className="text-sm text-stone-600">{c.audience}</p>
              <p className="mt-1 font-display text-3xl text-stone-950 sm:text-[2.1rem]">{c.name}</p>
              <p className="mt-3 max-w-[16rem] text-[15px] leading-relaxed text-stone-700">{c.blurb}</p>
              <p className="mt-3 text-sm font-semibold text-emerald-brand">{c.price}</p>
              <span className="mt-6 inline-flex rounded-full bg-night px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-emerald-brand">
                {c.cta}
              </span>
            </div>
            <div className="relative w-32 sm:w-44">
              <span aria-hidden="true" className="arch absolute -inset-1.5 border border-gold/70" />
              <span className="arch relative block aspect-[3/4.4] overflow-hidden">
                <Image
                  src={c.image}
                  alt={c.imageAlt}
                  width={c.imageWidth}
                  height={c.imageHeight}
                  sizes="176px"
                  className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function HowToOrder() {
  const bankReady = isBankTransferReady()
  const items = [
    {
      icon: Banknote,
      title: 'Cash on delivery',
      text: 'Pay the rider in cash when your parcel arrives, anywhere in Pakistan.',
    },
    ...(bankReady
      ? [
          {
            icon: Landmark,
            title: 'Bank transfer',
            text: `Prefer to pay first? Transfer to our ${STORE_INFO.bank.bankName} account; details are shown at checkout.`,
          },
        ]
      : []),
    {
      icon: MessageCircle,
      title: 'Help on WhatsApp',
      text: `Not sure about a size or colour? Message us on ${STORE_INFO.phone}.`,
      href: whatsappLink(),
    },
  ]

  return (
    <section aria-labelledby="ordering-heading" className="mt-8 bg-[#F3EEE2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="ordering-heading" className="font-display text-3xl text-stone-950">
          Ordering made simple
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon
            const body = (
              <>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 text-emerald-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-semibold text-stone-950">{item.title}</p>
                <p className="mt-1.5 max-w-xs text-[15px] leading-relaxed text-stone-700">{item.text}</p>
              </>
            )
            return 'href' in item && item.href ? (
              <a key={item.title} href={item.href} target="_blank" rel="noopener noreferrer" className="block hover:opacity-80">
                {body}
              </a>
            ) : (
              <div key={item.title}>{body}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div>
      <HeroBanner />
      <Collections />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
            Loading collections...
          </div>
        }
      >
        <SectionProducts category="girls" title="Baby Flora for girls" linkText="See all girls' outfits" />
        <SectionProducts category="boys" title="Boys' kurta and waistcoat sets" linkText="See all boys' outfits" />
      </Suspense>

      <HowToOrder />
    </div>
  )
}
