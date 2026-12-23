'use client'

import { Portal } from '@/components/portal'
import { useEffect, useRef, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollLock } from '@/components/motion-root'

gsap.registerPlugin(ScrollTrigger)

export interface WallPhoto {
  src: string
  width: number
  height: number
  alt: string
  href: string
}

/**
 * The client's catalogue pictures in columns that move at different speeds
 * while scrolling. Pictures are shown whole (never cropped). Clicking one
 * opens a full-screen viewer with arrows and a counter.
 */
export function PhotoWall({ photos }: { photos: WallPhoto[] }) {
  const wall = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  // Photos are dealt in turn into three columns (two on phones).
  const deal = (n: number) => {
    const cols: { photo: WallPhoto; i: number }[][] = Array.from({ length: n }, () => [])
    photos.forEach((photo, i) => cols[i % n].push({ photo, i }))
    return cols
  }
  const layouts = [
    { cols: deal(2), className: 'grid grid-cols-2 gap-3 py-4 sm:gap-5 md:hidden', moving: false },
    { cols: deal(3), className: 'hidden grid-cols-3 gap-5 py-16 md:grid', moving: true },
  ]

  useEffect(() => {
    const el = wall.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const speeds = [-60, 50, -110]
      el.querySelectorAll<HTMLElement>('[data-col]').forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: -speeds[i] },
          { y: speeds[i], ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <>
      <div ref={wall} className="overflow-hidden">
        {layouts.map((layout, l) => (
          <div key={l} className={layout.className}>
            {layout.cols.map((col, c) => (
              <div key={c} data-col={layout.moving ? '' : undefined} className="flex flex-col gap-3 sm:gap-5">
                {col.map(({ photo, i }) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setOpen(i)}
                    className="group relative block overflow-hidden rounded-2xl bg-white ring-1 ring-[#E9E2D2] transition hover:ring-gold"
                  >
                    <ProductImage
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      sizes="(min-width: 768px) 30vw, 50vw"
                      className="h-auto w-full transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="sr-only">Open larger</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {open !== null && <Viewer photos={photos} start={open} onClose={() => setOpen(null)} />}
    </>
  )
}

function Viewer({ photos, start, onClose }: { photos: WallPhoto[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touchX = useRef<number | null>(null)
  const n = photos.length
  useScrollLock(true)

  useEffect(() => {
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((v) => (v + 1) % n)
      if (e.key === 'ArrowLeft') setI((v) => (v - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n, onClose])

  const photo = photos[i]
  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Photo viewer"
        className="fixed inset-0 z-50 flex flex-col bg-night/95 backdrop-blur"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 40) setI((v) => (v + (dx < 0 ? 1 : -1) + n) % n)
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6">
          <p className="font-display text-lg" aria-live="polite">
            {String(i + 1).padStart(2, '0')} <span className="text-[#B9B29F]">/ {String(n).padStart(2, '0')}</span>
          </p>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close viewer" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 hover:border-gold hover:text-gold">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="relative flex-1">
          <ProductImage key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain p-2 sm:p-6" />
          <button type="button" onClick={() => setI((v) => (v - 1 + n) % n)} aria-label="Previous photo" className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-night shadow sm:left-6">
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setI((v) => (v + 1) % n)} aria-label="Next photo" className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-night shadow sm:right-6">
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <div className="px-4 py-4 text-center">
          <Link href={photo.href} className="inline-flex rounded-full bg-gold px-7 py-3 text-sm font-semibold text-night hover:bg-[#D6B266]">
            See this outfit
          </Link>
        </div>
      </div>
    </Portal>
  )
}
