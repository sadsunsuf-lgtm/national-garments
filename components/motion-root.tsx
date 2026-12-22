'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// The Lenis instance is shared so other parts (the promise strip) can read
// the scroll speed. It stays null when the visitor asked for reduced motion.
let lenisInstance: Lenis | null = null
export function getLenis() {
  return lenisInstance
}

/**
 * Site-wide motion:
 * - Lenis smooth scrolling, kept in step with GSAP ScrollTrigger
 * - a thin gold reading-progress line at the top of the page
 * - scroll reveals for anything marked with data-reveal:
 *     data-reveal="rise"    headline lines rise from behind a line
 *     data-reveal="curtain" a picture opens like a curtain
 *     data-reveal="group"   children arrive in small groups
 *     data-reveal="line"    a thin line draws itself
 *     data-reveal="fade"    a gentle fade up
 * (reveals run in <RevealScope>, below).
 */
export function MotionRoot() {
  const bar = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Smooth scrolling and the progress line, set up once.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const setBar = (p: number) => {
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setBar(max > 0 ? window.scrollY / max : 0)
    }

    if (reduce) {
      window.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
      return () => window.removeEventListener('scroll', onScroll)
    }

    const lenis = new Lenis({ duration: 1.1, anchors: true })
    lenisInstance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    lenis.on('scroll', onScroll)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    onScroll()

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])

  // Back to the top on every page change.
  useEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true })
  }, [pathname])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gold" />
    </div>
  )
}

/** Stops the page behind a drawer or window from scrolling while it is open. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const lenis = getLenis()
    const prev = document.documentElement.style.overflow
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = prev
    }
  }, [active])
}

/**
 * Scroll reveals for anything marked with data-reveal inside this wrapper.
 * Each wrapper starts its animations only once its own part of the page has
 * loaded, so streamed sections are never touched before React takes them over.
 * Content is fully visible without JavaScript; the hidden start state is only
 * set here, right before each animation runs.
 */
export function RevealScope({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scope = root.current
    if (!scope) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      scope.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.closest('[data-reveal-scope]') !== scope) return
        const kind = el.dataset.reveal
        const trigger = { trigger: el, start: 'top 85%', once: true }

        if (kind === 'rise') {
          // Each line sits in a clipped wrapper, so the words rise from behind a line.
          const lines = el.querySelectorAll<HTMLElement>('[data-line]')
          gsap.fromTo(
            lines.length ? lines : el,
            { yPercent: 110 },
            { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.12, scrollTrigger: trigger }
          )
        } else if (kind === 'curtain') {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: trigger }
          )
        } else if (kind === 'group') {
          gsap.fromTo(
            el.children,
            { y: 36, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.09, scrollTrigger: trigger }
          )
        } else if (kind === 'line') {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 1.2, ease: 'power2.inOut', scrollTrigger: trigger }
          )
        } else {
          gsap.fromTo(el, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power2.out', scrollTrigger: trigger })
        }
      })
    }, scope)

    // Pictures load after the first layout, so measure again once they do.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const t = window.setTimeout(refresh, 800)
    return () => {
      window.removeEventListener('load', refresh)
      window.clearTimeout(t)
      ctx.revert()
    }
  }, [])

  return (
    <div ref={root} data-reveal-scope="" className={className}>
      {children}
    </div>
  )
}
