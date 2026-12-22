'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gsap from 'gsap'

export interface SplitSide {
  slug: string
  name: string
  audience: string
  blurb: string
  price: string
  cta: string
  image: { src: string; alt: string; width: number; height: number }
}

/**
 * Girls and boys side by side. On large screens the two halves meet on a
 * diagonal line that follows the mouse, so the side you point at opens up.
 * On phones and tablets the two collections are stacked photo cards.
 */
export function CollectionSplit({ girls, boys }: { girls: SplitSide; boys: SplitSide }) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const setSplit = gsap.quickTo(el, '--split', { duration: 0.9, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      const pct = ((e.clientX - r.left) / r.width) * 100
      // Pointing at a side widens it: the line moves away from the pointer.
      setSplit(pct < 50 ? 50 + (50 - pct) * 0.35 : 50 - (pct - 50) * 0.35)
    }
    const leave = () => setSplit(50)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <>
      {/* Phones and tablets: stacked cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:hidden" data-reveal="group">
        {[girls, boys].map((c) => (
          <Link
            key={c.slug}
            href={`/shop?category=${c.slug}`}
            className="group relative isolate flex min-h-[480px] flex-col justify-end overflow-hidden rounded-[28px] bg-night p-7 text-white"
          >
            <Image
              src={c.image.src}
              alt={c.image.alt}
              width={c.image.width}
              height={c.image.height}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-top"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,36,28,0.95)_0%,rgba(8,36,28,0.5)_38%,transparent_62%)]"
            />
            <p className="text-sm text-gold-soft">{c.audience}</p>
            <p className="mt-1 font-display text-4xl">{c.name}</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#E4DECF]">{c.blurb}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="inline-flex rounded-full bg-gold px-6 py-3 text-sm font-semibold text-night">{c.cta}</span>
              <span className="text-sm font-medium text-white">{c.price}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Large screens: diagonal split */}
      <div
        ref={stage}
        data-reveal="curtain"
        style={{ ['--split' as string]: 50 }}
        className="relative hidden h-[600px] overflow-hidden rounded-[32px] lg:block"
      >
        {/* Girls: the whole stage, light */}
        <div className="absolute inset-0 bg-petal">
          <span aria-hidden="true" className="outline-word absolute -left-6 bottom-[-0.18em] select-none font-display text-[11rem] leading-none [-webkit-text-stroke-color:rgba(138,109,44,0.18)]">
            Flora
          </span>
          <div className="absolute left-[5%] top-1/2 w-[21%] -translate-y-1/2">
            <SideText side={girls} tone="light" />
          </div>
          <div className="arch absolute bottom-0 left-[27%] h-[88%] w-[17%] overflow-hidden bg-white ring-1 ring-gold/50">
            <Image src={girls.image.src} alt={girls.image.alt} width={girls.image.width} height={girls.image.height} sizes="240px" className="h-full w-full object-cover object-top" />
          </div>
        </div>

        {/* Boys: clipped from the right along the moving diagonal, dark */}
        <div
          className="absolute inset-0 bg-night"
          style={{
            clipPath:
              'polygon(calc((var(--split) + 6) * 1%) 0, 100% 0, 100% 100%, calc((var(--split) - 6) * 1%) 100%)',
          }}
        >
          <span aria-hidden="true" className="outline-word absolute -right-6 bottom-[-0.18em] select-none font-display text-[11rem] leading-none">
            Boys
          </span>
          <div className="arch absolute bottom-0 right-[27%] h-[88%] w-[17%] overflow-hidden bg-[#123F33] ring-1 ring-gold/50">
            <Image src={boys.image.src} alt={boys.image.alt} width={boys.image.width} height={boys.image.height} sizes="240px" className="h-full w-full object-cover object-top" />
          </div>
          <div className="absolute right-[5%] top-1/2 w-[21%] -translate-y-1/2 text-right">
            <SideText side={boys} tone="dark" />
          </div>
        </div>

        {/* The dividing line itself */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gold"
          style={{
            clipPath:
              'polygon(calc((var(--split) + 6) * 1% - 1px) 0, calc((var(--split) + 6) * 1% + 1px) 0, calc((var(--split) - 6) * 1% + 1px) 100%, calc((var(--split) - 6) * 1% - 1px) 100%)',
          }}
        />
      </div>
    </>
  )
}

function SideText({ side, tone }: { side: SplitSide; tone: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <>
      <p className={`text-sm ${dark ? 'text-gold-soft' : 'text-[#8A6D2C]'}`}>{side.audience}</p>
      <p className={`mt-2 font-display text-[2.6rem] leading-[1.05] ${dark ? 'text-white' : 'text-stone-950'}`}>{side.name}</p>
      <p className={`mt-4 text-[15px] leading-relaxed ${dark ? 'text-[#D9D3C3]' : 'text-stone-700'}`}>{side.blurb}</p>
      <p className={`mt-4 font-display text-lg ${dark ? 'text-gold' : 'text-emerald-brand'}`}>{side.price}</p>
      <Link
        href={`/shop?category=${side.slug}`}
        className={`mt-6 inline-flex rounded-full px-7 py-3 text-sm font-semibold transition ${
          dark ? 'bg-gold text-night hover:bg-[#D6B266]' : 'bg-night text-white hover:bg-emerald-brand'
        }`}
      >
        {side.cta}
      </Link>
    </>
  )
}
