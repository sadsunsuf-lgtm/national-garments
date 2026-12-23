import { Suspense } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { MessageCircle, Plus } from 'lucide-react'
import { getCatalogData } from '@/lib/catalog'
import { ProductCard } from '@/components/product-card'
import { HomeHeroSlider, type HeroSlide } from '@/components/home-hero-slider'
import { SizeFinder } from '@/components/size-finder'
import { ProductCarousel } from '@/components/product-carousel'
import { SectionHeading } from '@/components/section-heading'
import { PromiseStrip } from '@/components/home/promise-strip'
import { CollectionSplit, type SplitSide } from '@/components/home/collection-split'
import { OutfitShowcase, type ShowcaseItem } from '@/components/home/outfit-showcase'
import { PhotoWall, type WallPhoto } from '@/components/home/photo-wall'
import { STORE_INFO, isBankTransferReady } from '@/lib/store-info'
import { whatsappLink } from '@/components/whatsapp-button'
import { RevealScope } from '@/components/motion-root'
import { formatPkr, parseImagesJson } from '@/lib/format'
import { compareAtFor } from '@/lib/compare-at'
import { imageSize } from '@/lib/image-sizes'

// Each page names its own address, so Google does not treat them all as the homepage.
export const metadata: Metadata = { alternates: { canonical: '/' } }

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


const GIRLS: SplitSide = {
  slug: 'girls',
  name: 'Baby Flora',
  audience: 'For girls',
  blurb: 'Frocks, denim sets and winter outfits in sizes 18 to 28.',
  price: 'Rs 1,400 to Rs 1,600',
  cta: 'Shop girls',
  image: { src: '/images/hero/girls-pink.jpg', alt: 'Girl in a pink Baby Flora frock with white trousers', width: 480, height: 998 },
}

const BOYS: SplitSide = {
  slug: 'boys',
  name: 'National Garments',
  audience: 'For boys',
  blurb: 'Kurta shalwar and embroidered waistcoat sets for special occasions.',
  price: 'Rs 2,000 to Rs 2,200',
  cta: 'Shop boys',
  image: { src: '/images/hero/boys-brown.jpg', alt: 'Boy in a brown waistcoat and kurta shalwar set', width: 461, height: 992 },
}

function promiseItems() {
  return [
    'Cash on delivery across Pakistan',
    'Free shipping on orders over Rs 5,000',
    `Help on WhatsApp ${STORE_INFO.phone}`,
    ...(isBankTransferReady() ? [`Bank transfer to ${STORE_INFO.bank.bankName}`] : []),
    'Baby Flora for girls, sizes 18 to 28',
    'Boys sizes 14 to 30',
  ]
}

type CatalogProduct = Awaited<ReturnType<typeof getCatalogData>>['products'][number]

function sizesLabel(p: CatalogProduct) {
  const nums = Array.from(new Set(p.variants.map((v) => v.size)))
  const numeric = nums.every((s) => /^\d+$/.test(s))
  if (numeric && nums.length > 1) {
    const sorted = nums.map(Number).sort((a, b) => a - b)
    return `${sorted[0]} to ${sorted[sorted.length - 1]}`
  }
  return nums.join(', ')
}

// Girls and boys taken in turn, so both sections show up early.
function alternate(all: CatalogProduct[]) {
  const girls = all.filter((p) => p.category.slug === 'girls')
  const boys = all.filter((p) => p.category.slug === 'boys')
  const out: CatalogProduct[] = []
  for (let i = 0; i < Math.max(girls.length, boys.length); i++) {
    if (girls[i]) out.push(girls[i])
    if (boys[i]) out.push(boys[i])
  }
  return out
}

function Collections() {
  return (
    <section aria-labelledby="collections-heading" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
      <SectionHeading id="collections-heading" label="Two collections" lines={['One for girls,', 'one for boys']} />
      <div className="mt-10">
        <CollectionSplit girls={GIRLS} boys={BOYS} />
      </div>
    </section>
  )
}

const PER_SECTION = 4

// Featured row, one-outfit-at-a-time showcase and photo wall share one
// catalogue read, so the database is asked once for the whole homepage.
async function CatalogSections() {
  const { products: all } = await getCatalogData()
  if (all.length === 0) return null

  // Four outfits from each section: featured ones first, then the newest.
  const featured = ['girls', 'boys'].flatMap((slug) => all.filter((p) => p.category.slug === slug).slice(0, PER_SECTION))
  const featuredIds = new Set(featured.map((p) => p.id))

  // Showcase: outfits not already in the featured row, girls and boys in turn.
  const rest = alternate(all.filter((p) => !featuredIds.has(p.id)))
  const showcase: ShowcaseItem[] = (rest.length >= 4 ? rest : alternate(all)).slice(0, 6).map((p) => {
    const prices = p.variants.map((v) => v.priceOverridePkr ?? p.pricePkr)
    const min = prices.length ? Math.min(...prices) : p.pricePkr
    const was = compareAtFor(min, p)
    return {
      slug: p.slug,
      title: p.title,
      section: p.category.slug === 'girls' ? 'Baby Flora, for girls' : 'National Garments, for boys',
      sizes: sizesLabel(p),
      price: prices.length && Math.max(...prices) !== min ? `From ${formatPkr(min)}` : formatPkr(min),
      was: was ? formatPkr(was) : null,
      fabric: p.fabric,
      image: parseImagesJson(p.imagesJson)[0],
    }
  })

  const wall: WallPhoto[] = alternate(all)
    .slice(0, 9)
    .map((p) => {
      const src = parseImagesJson(p.imagesJson)[0]
      const [width, height] = imageSize(src)
      return { src, width, height, alt: p.title, href: `/products/${p.slug}` }
    })

  return (
    <RevealScope>
      <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading id="featured-heading" label="Featured outfits" lines={['Picked for', 'this season']} />
          <Link
            href="/shop"
            className="text-sm font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-emerald-brand"
          >
            See every outfit
          </Link>
        </div>
        <div className="mt-10" data-reveal="fade">
          <ProductCarousel label="Featured outfits">
            {featured.map((product) => (
              <div key={product.id} className="w-[62%] shrink-0 snap-start sm:w-[30%] lg:w-[23%]">
                <ProductCard product={product} />
              </div>
            ))}
          </ProductCarousel>
        </div>
      </section>

      {showcase.length > 0 && (
        <section aria-labelledby="showcase-heading" className="relative rounded-t-[40px] bg-night text-white sm:rounded-t-[56px]">
          <span aria-hidden="true" className="outline-word pointer-events-none absolute right-0 top-10 select-none font-display text-[22vw] leading-none lg:text-[13rem]">
            Outfits
          </span>
          <div className="relative mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
            <SectionHeading id="showcase-heading" tone="dark" label="One at a time" lines={['A closer look', 'at each outfit']} />
          </div>
          <OutfitShowcase items={showcase} />
        </section>
      )}

      <section aria-labelledby="wall-heading" className="relative -mt-10 rounded-t-[40px] bg-ivory sm:rounded-t-[56px]">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading id="wall-heading" label="The catalogue" lines={['Every detail,', 'up close']} />
            <p className="max-w-sm text-[15px] leading-relaxed text-stone-700">
              The pictures from our catalogue. Tap any outfit to see it full screen.
            </p>
          </div>
          <PhotoWall photos={wall} />
        </div>
      </section>
    </RevealScope>
  )
}

function HowToOrder() {
  const bankReady = isBankTransferReady()
  const steps = [
    { title: 'Pick an outfit and size', text: 'Use the size finder or browse girls and boys. Each outfit lists its sizes and price.' },
    { title: 'Add to bag and check out', text: 'Enter your name, phone and address. No account needed.' },
    {
      title: 'Pay the way you like',
      text: bankReady
        ? `Cash on delivery anywhere in Pakistan, or bank transfer to our ${STORE_INFO.bank.bankName} account.`
        : 'Cash on delivery anywhere in Pakistan.',
    },
    { title: 'Track your order', text: 'Check your order status any time with your order number.' },
  ]
  return (
    <section aria-labelledby="ordering-heading" className="bg-[#F3EEE2]">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading id="ordering-heading" label="How ordering works" lines={['Four simple steps', 'to your door']} />
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal="group">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-gold/60 pt-5">
              <p className="font-display text-4xl text-[#8A6D2C]">{String(i + 1).padStart(2, '0')}</p>
              <p className="mt-4 text-lg font-semibold text-stone-950">{step.title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-stone-700">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/orders/track" className="inline-flex items-center gap-2 rounded-full border border-night/30 px-6 py-3 text-sm font-semibold text-night hover:border-gold">
            Track an order
          </Link>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-night/30 px-6 py-3 text-sm font-semibold text-night hover:border-gold">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}

// Only answers the shop has confirmed. Delivery times and returns are left
// out until the client gives their real rules.
function Questions() {
  const bankReady = isBankTransferReady()
  const faqs = [
    {
      q: 'How do I pay?',
      a: bankReady
        ? `Cash on delivery: pay the rider when your parcel arrives. You can also pay first by bank transfer to our ${STORE_INFO.bank.bankName} account; the details are shown at checkout.`
        : 'Cash on delivery: pay the rider when your parcel arrives.',
    },
    { q: 'Do you deliver to my city?', a: 'We deliver across Pakistan with cash on delivery.' },
    { q: 'Is shipping free?', a: 'Shipping is free on orders over Rs 5,000. The checkout shows any shipping charge before you place the order.' },
    {
      q: 'Which sizes do you have?',
      a: 'Baby Flora girls outfits come in sizes 18 to 28, and boys outfits in sizes 14 to 30. Each outfit page shows the sizes in stock.',
    },
    { q: 'I’m not sure which size to pick. Can you help?', a: `Yes. Message us on WhatsApp at ${STORE_INFO.phone} with your child’s age and height and we’ll suggest a size.` },
    { q: 'How do I check my order?', a: 'Open Track Order and enter your order number and phone number.' },
  ]
  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading id="faq-heading" label="Questions" lines={['Questions', 'parents ask us']} />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-stone-700">
            Can&apos;t find your answer?{' '}
            <Link href="/contact" className="font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-4">
              Contact us
            </Link>
            .
          </p>
        </div>
        <div className="lg:col-span-7" data-reveal="group">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-gold/40 py-1 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-stone-950 hover:text-emerald-brand">
                {f.q}
                <Plus className="h-5 w-5 shrink-0 text-[#8A6D2C] transition group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-stone-700">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function FinalBanner() {
  return (
    <section aria-labelledby="final-heading" className="px-4 pb-24 sm:px-6 lg:px-8">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 overflow-hidden rounded-[36px] bg-night px-6 py-14 sm:px-12 lg:grid-cols-2 lg:py-0">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/2 h-[40rem] w-[40rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,162,80,0.18),transparent_62%)]" />
        <div className="relative lg:py-20">
          <SectionHeading id="final-heading" tone="dark" label="Ready when you are" lines={['Dress them up', 'for the next occasion']} />
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#D9D3C3]">
            Pay cash when the parcel arrives. Free shipping on orders over Rs&nbsp;5,000.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="inline-flex rounded-full bg-gold px-8 py-3.5 text-[15px] font-semibold text-night transition hover:bg-[#D6B266]">
              Shop the collection
            </Link>
            <Link href="/contact" className="inline-flex rounded-full border border-[#F4EEDF]/50 px-8 py-3.5 text-[15px] font-semibold text-white transition hover:border-gold hover:text-gold">
              Contact us
            </Link>
          </div>
        </div>
        <div className="relative mx-auto w-[62%] max-w-[300px] lg:mt-14 lg:self-end">
          <span aria-hidden="true" className="arch absolute -inset-3 border border-gold/60" />
          <div className="arch relative aspect-[3/5] overflow-hidden bg-[#123F33]" data-reveal="curtain">
            <Image
              src="/images/hero/boys-lightblue.jpg"
              alt="Boy in a light blue kurta and embroidered waistcoat set"
              width={479}
              height={1108}
              sizes="300px"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <RevealScope>
      <HomeHeroSlider
        slides={SLIDES}
        facts={['Cash on delivery across Pakistan', 'Free shipping over Rs 5,000', 'Sizes 14 to 30']}
      />

      {/* The size finder overlaps the bottom of the banner */}
      <div id="size-finder" className="relative z-10 mx-auto -mt-20 max-w-7xl scroll-mt-28 px-4 sm:-mt-24 sm:px-6 lg:px-8">
        <SizeFinder />
      </div>

      <div className="mt-14">
        <PromiseStrip items={promiseItems()} />
      </div>

      <Collections />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-stone-600 sm:px-6 lg:px-8">Loading outfits...</div>
        }
      >
        <CatalogSections />
      </Suspense>

      <HowToOrder />
      <Questions />
      <FinalBanner />
    </RevealScope>
  )
}
