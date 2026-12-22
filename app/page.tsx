import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Banknote, Landmark, MessageCircle } from 'lucide-react'
import { getCatalogData } from '@/lib/catalog'
import { ProductCard } from '@/components/product-card'
import { HomeHeroSlider, type HeroSlide } from '@/components/home-hero-slider'
import { SizeFinder } from '@/components/size-finder'
import { ProductCarousel } from '@/components/product-carousel'
import { STORE_INFO, isBankTransferReady } from '@/lib/store-info'
import { whatsappLink } from '@/components/whatsapp-button'

// Banner photos are cropped from the client's own product pictures
// (public/images/kids/...), with the catalogue text removed.
const SLIDES: HeroSlide[] = [
  {
    kicker: 'National Garments & Baby Flora',
    title: 'Dressed up for every family occasion',
    text: 'Embroidered waistcoat sets for boys and the Baby Flora collection for girls. Cash on delivery across Pakistan.',
    cta: { label: 'Shop the collection', href: '/shop' },
    image: {
      src: '/images/hero/boys-navy.jpg',
      alt: 'Boy in a navy kurta with an embroidered waistcoat, standing in a garden archway',
      width: 465,
      height: 1034,
    },
  },
  {
    kicker: 'Baby Flora, for girls',
    title: 'Frocks and sets as sweet as they are',
    text: 'Bows, florals and soft denim in sizes 18 to 28, from Rs 1,400.',
    cta: { label: 'Shop Baby Flora', href: '/shop?category=girls' },
    image: {
      src: '/images/hero/girls-shop.jpg',
      alt: 'Little girl in a Baby Flora grey floral frock with a bunny bag',
      width: 720,
      height: 963,
      position: 'object-[50%_20%]',
    },
  },
  {
    kicker: 'National Garments, for boys',
    title: 'Little gentlemen in kurta and waistcoat',
    text: 'Kurta shalwar and embroidered waistcoat sets in sizes 14 to 30, from Rs 2,000.',
    cta: { label: 'Shop boys', href: '/shop?category=boys' },
    image: {
      src: '/images/hero/boys-lightblue.jpg',
      alt: 'Boy in a light blue kurta and embroidered waistcoat set',
      width: 479,
      height: 1108,
    },
  },
]

const COLLECTIONS = [
  {
    slug: 'girls',
    name: 'Baby Flora',
    audience: 'For girls',
    blurb: 'Frocks, denim sets and winter outfits in sizes 18 to 28.',
    price: 'Rs 1,400 to Rs 1,600',
    image: '/images/hero/girls-pink.jpg',
    imageAlt: 'Girl in a pink Baby Flora frock with white trousers',
    imageWidth: 480,
    imageHeight: 998,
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
    cta: 'Shop boys',
  },
]

function PromiseStrip() {
  const items = [
    'Cash on delivery across Pakistan',
    'Free shipping on orders over Rs 5,000',
    `Help on WhatsApp ${STORE_INFO.phone}`,
    ...(isBankTransferReady() ? [`Bank transfer to ${STORE_INFO.bank.bankName}`] : []),
    'Baby Flora for girls, sizes 18 to 28',
    'Boys sizes 14 to 30',
  ]
  // The list is drawn twice so the strip can loop without a gap.
  const loop = [...items, ...items]
  return (
    <div className="marquee overflow-hidden bg-gold py-3.5 text-night">
      <p className="sr-only">{items.join('. ')}</p>
      <div aria-hidden="true" className="marquee-track flex w-max items-center">
        {loop.map((item, i) => (
          <span key={i} className="flex items-center whitespace-nowrap font-display text-lg">
            <span className="px-7">{item}</span>
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-night" />
          </span>
        ))}
      </div>
    </div>
  )
}

function Collections() {
  return (
    <section aria-labelledby="collections-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <h2 id="collections-heading" className="font-display text-3xl text-stone-950 sm:text-4xl">
        Shop by collection
      </h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.slug}
            href={`/shop?category=${c.slug}`}
            className="group relative isolate flex min-h-[460px] flex-col justify-end overflow-hidden rounded-[28px] bg-night p-7 text-white sm:min-h-[560px] sm:p-9"
          >
            <Image
              src={c.image}
              alt={c.imageAlt}
              width={c.imageWidth}
              height={c.imageHeight}
              sizes="(min-width: 768px) 600px, 100vw"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,36,28,0.95)_0%,rgba(8,36,28,0.55)_38%,transparent_65%)]"
            />
            <span aria-hidden="true" className="absolute inset-3 -z-10 rounded-[22px] border border-gold/0 transition group-hover:border-gold/60" />
            <p className="text-sm text-gold-soft">{c.audience}</p>
            <p className="mt-1 font-display text-4xl sm:text-5xl">{c.name}</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#E4DECF]">{c.blurb}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="inline-flex rounded-full bg-gold px-6 py-3 text-sm font-semibold text-night transition group-hover:bg-[#D6B266]">
                {c.cta}
              </span>
              <span className="text-sm font-medium text-white">{c.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

const PER_SECTION = 4

async function FeaturedOutfits() {
  // Four outfits from each section: featured ones first, then the newest.
  const { products: all } = await getCatalogData()
  const products = ['girls', 'boys'].flatMap((slug) =>
    all.filter((p) => p.category.slug === slug).slice(0, PER_SECTION)
  )
  if (products.length === 0) return null

  return (
    <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="featured-heading" className="font-display text-3xl text-stone-950 sm:text-4xl">
          Loved by our customers
        </h2>
        <Link
          href="/shop"
          className="text-sm font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-emerald-brand"
        >
          See every outfit
        </Link>
      </div>

      <div className="mt-8">
        <ProductCarousel label="Featured outfits">
          {products.map((product) => (
            <div key={product.id} className="w-[62%] shrink-0 snap-start sm:w-[30%] lg:w-[23%]">
              <ProductCard product={product} />
            </div>
          ))}
        </ProductCarousel>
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
    <section aria-labelledby="ordering-heading" className="bg-[#F3EEE2]">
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
      <HomeHeroSlider slides={SLIDES} />

      {/* The size finder overlaps the bottom of the banner */}
      <div className="relative z-10 mx-auto -mt-20 max-w-7xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
        <SizeFinder />
      </div>

      <div className="mt-14">
        <PromiseStrip />
      </div>

      <Collections />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">
            Loading outfits...
          </div>
        }
      >
        <FeaturedOutfits />
      </Suspense>

      <HowToOrder />
    </div>
  )
}
