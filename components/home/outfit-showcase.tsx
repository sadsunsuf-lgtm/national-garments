'use client'

import { useEffect, useRef, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getLenis } from '@/components/motion-root'

export interface ShowcaseItem {
  slug: string
  title: string
  section: string
  sizes: string
  price: string
  was: string | null
  fabric: string
  image: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * One outfit at a time. On large screens the section stays in place while
 * scrolling moves through the outfits. On phones it is a single card that
 * changes with a swipe or the arrows, so scrolling is never held.
 */
export function OutfitShowcase({ items }: { items: ShowcaseItem[] }) {
  const outer = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [pinned, setPinned] = useState(false)
  const count = items.length
  const touchX = useRef<number | null>(null)

  // Large screens: pick the outfit from how far the visitor has scrolled.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setPinned(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!pinned) return
    const el = outer.current
    if (!el) return
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = Math.min(0.9999, Math.max(0, -r.top / total))
      setIndex(Math.floor(p * count))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pinned, count])

  function go(next: number) {
    const i = ((next % count) + count) % count
    const el = outer.current
    if (pinned && el) {
      // Scroll to the part of the section that shows this outfit.
      const top = el.getBoundingClientRect().top + window.scrollY
      const total = el.offsetHeight - window.innerHeight
      const y = top + ((i + 0.5) / count) * total
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { duration: 0.9 })
      else window.scrollTo({ top: y, behavior: 'smooth' })
    } else {
      setIndex(i)
    }
  }

  return (
    <div ref={outer} style={pinned ? { height: `${count * 65 + 35}vh` } : undefined} className="relative">
      <div className={pinned ? 'sticky top-0 flex h-screen items-center' : ''}>
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-0">
          {/* Number list */}
          <ol className="hidden lg:col-span-2 lg:block" aria-label="Outfits">
            {items.map((it, i) => (
              <li key={it.slug}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 py-2 text-left font-display text-lg transition ${
                    i === index ? 'text-gold' : 'text-[#8F8A7A] hover:text-[#E9E1CC]'
                  }`}
                >
                  <span className={`h-px transition-all ${i === index ? 'w-10 bg-gold' : 'w-4 bg-[#8F8A7A]'}`} aria-hidden="true" />
                  {pad(i + 1)}
                  <span className="sr-only">{it.title}</span>
                </button>
              </li>
            ))}
          </ol>

          {/* Words */}
          <div className="order-2 lg:order-none lg:col-span-5">
            <div className="grid">
              {items.map((it, i) => (
                <div
                  key={it.slug}
                  aria-hidden={i !== index}
                  className={`col-start-1 row-start-1 transition duration-700 ${
                    i === index ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
                  }`}
                >
                  <p className="text-sm text-gold-soft">{it.section}</p>
                  <p className="mt-3 font-display text-[2.1rem] leading-[1.08] text-white sm:text-5xl">{it.title}</p>
                  <dl className="mt-6 grid max-w-sm grid-cols-2 gap-x-6 gap-y-3 border-t border-[#F4EEDF]/15 pt-5 text-sm">
                    <dt className="text-[#B9B29F]">Sizes</dt>
                    <dd className="text-white">{it.sizes}</dd>
                    {it.fabric && (
                      <>
                        <dt className="text-[#B9B29F]">Fabric</dt>
                        <dd className="text-white">{it.fabric}</dd>
                      </>
                    )}
                  </dl>
                  <p className="mt-6 font-display text-3xl text-gold">
                    {it.was && <span className="mr-2 font-sans text-base text-[#B9B29F] line-through">{it.was}</span>}
                    {it.price}
                  </p>
                  <Link
                    href={`/products/${it.slug}`}
                    tabIndex={i === index ? 0 : -1}
                    className="mt-8 inline-flex rounded-full bg-gold px-8 py-3.5 text-[15px] font-semibold text-night transition hover:bg-[#D6B266]"
                  >
                    See this outfit
                  </Link>
                </div>
              ))}
            </div>

            <div className="mt-10 flex items-center gap-5">
              <p className="font-display text-white" aria-live="polite">
                <span className="text-4xl">{pad(index + 1)}</span>
                <span className="ml-1 text-lg text-[#B9B29F]">/ {pad(count)}</span>
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => go(index - 1)} aria-label="Previous outfit" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F4EEDF]/35 text-white transition hover:border-gold hover:text-gold">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Next outfit" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F4EEDF]/35 text-white transition hover:border-gold hover:text-gold">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Photo */}
          <div className="order-1 lg:order-none lg:col-span-5">
            <div
              className="relative mx-auto w-[78%] max-w-[420px] touch-pan-y"
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current === null) return
                const dx = e.changedTouches[0].clientX - touchX.current
                touchX.current = null
                if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
              }}
            >
              <span aria-hidden="true" className="arch absolute -inset-3 border border-gold/60" />
              <div className="arch relative aspect-[3/4] overflow-hidden bg-white">
                {items.map((it, i) => (
                  <ProductImage
                    key={it.slug}
                    src={it.image}
                    alt={i === index ? it.title : ''}
                    fill
                    sizes="(min-width: 1024px) 420px, 78vw"
                    className={`object-contain transition duration-700 ${i === index ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
