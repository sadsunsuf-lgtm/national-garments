'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface HeroSlide {
  kicker: string
  title: string
  text: string
  cta: { label: string; href: string }
  image: { src: string; alt: string; width: number; height: number; position?: string }
}

const AUTOPLAY_MS = 6500

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function HomeHeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = slides.length

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count])

  useEffect(() => {
    if (paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => go(index + 1), AUTOPLAY_MS)
    return () => window.clearTimeout(id)
  }, [index, paused, go])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="New collections"
      className="relative overflow-hidden bg-night text-[#F4EEDF]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-1/2 h-[52rem] w-[52rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,162,80,0.2),transparent_62%)]"
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-32 pt-10 sm:px-6 sm:pb-36 lg:min-h-[640px] lg:grid-cols-12 lg:items-center lg:gap-6 lg:px-8 lg:pb-40 lg:pt-14">
        {/* Words: every slide sits in the same grid cell, only the active one is shown */}
        <div className="grid lg:col-span-6">
          {slides.map((slide, i) => {
            const active = i === index
            return (
              <div
                key={slide.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={!active}
                className={`col-start-1 row-start-1 transition duration-700 ${
                  active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                }`}
              >
                <p className="font-display text-lg text-gold">{slide.kicker}</p>
                {i === 0 ? (
                  <h1 className="mt-4 font-display text-[2.5rem] leading-[1.06] text-white sm:text-6xl lg:text-[4.4rem]">
                    {slide.title}
                  </h1>
                ) : (
                  <p className="mt-4 font-display text-[2.5rem] leading-[1.06] text-white sm:text-6xl lg:text-[4.4rem]">
                    {slide.title}
                  </p>
                )}
                <p className="mt-6 max-w-md text-base leading-relaxed text-[#D9D3C3] sm:text-lg">{slide.text}</p>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.cta.href}
                    tabIndex={active ? 0 : -1}
                    className="inline-flex items-center justify-center rounded-full bg-gold px-8 py-3.5 text-[15px] font-semibold text-night shadow-[0_10px_30px_-10px_rgba(200,162,80,0.7)] transition hover:bg-[#D6B266]"
                  >
                    {slide.cta.label}
                  </Link>
                  <Link
                    href="/contact"
                    tabIndex={active ? 0 : -1}
                    className="inline-flex items-center justify-center rounded-full border border-[#F4EEDF]/50 px-8 py-3.5 text-[15px] font-semibold text-white transition hover:border-gold hover:text-gold"
                  >
                    Contact us
                  </Link>
                </div>
              </div>
            )
          })}

          {/* Counter and arrows */}
          <div className="mt-10 flex items-center gap-5">
            <p className="font-display text-white" aria-live="polite">
              <span className="text-4xl">{pad(index + 1)}</span>
              <span className="ml-1 text-lg text-[#B9B29F]">/ {pad(count)}</span>
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous slide"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F4EEDF]/35 text-white transition hover:border-gold hover:text-gold"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next slide"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F4EEDF]/35 text-white transition hover:border-gold hover:text-gold"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="hidden flex-1 gap-1.5 sm:flex" aria-hidden="true">
              {slides.map((slide, i) => (
                <span key={slide.title} className="relative h-0.5 flex-1 overflow-hidden bg-[#F4EEDF]/20">
                  <span
                    key={i === index ? `on-${index}` : 'off'}
                    className={`absolute inset-y-0 left-0 bg-gold ${
                      i < index ? 'w-full' : i === index ? (paused ? 'w-full' : 'hero-progress') : 'w-0'
                    }`}
                    style={i === index && !paused ? { animationDuration: `${AUTOPLAY_MS}ms` } : undefined}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Photo in a Mughal arch, cross-fading between slides */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto w-[70%] max-w-[400px] sm:w-[52%] lg:w-[78%]">
            <span aria-hidden="true" className="arch absolute -inset-3 border border-gold/70" />
            <span aria-hidden="true" className="arch absolute -inset-6 hidden border border-gold/25 sm:block" />
            <div className="arch relative aspect-[4/5] overflow-hidden bg-[#123F33]">
              {slides.map((slide, i) => (
                <Image
                  key={slide.image.src}
                  src={slide.image.src}
                  alt={i === index ? slide.image.alt : ''}
                  width={slide.image.width}
                  height={slide.image.height}
                  priority={i === 0}
                  sizes="(min-width: 1024px) 400px, 70vw"
                  className={`absolute inset-0 h-full w-full object-cover transition duration-1000 ${
                    slide.image.position ?? 'object-top'
                  } ${i === index ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
