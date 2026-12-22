'use client'

import { useEffect, useRef } from 'react'
import { getLenis } from '@/components/motion-root'

// Gold strip of real shop promises. It drifts slowly on its own, speeds up
// while the visitor scrolls, and runs backwards when they scroll up.
export function PromiseStrip({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = track.current
    const box = wrap.current
    if (!el || !box) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let x = 0
    let dir = 1
    let visible = true
    let hovered = false
    let raf = 0
    let last = performance.now()
    let lastY = window.scrollY

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(box)
    const enter = () => (hovered = true)
    const leave = () => (hovered = false)
    box.addEventListener('mouseenter', enter)
    box.addEventListener('mouseleave', leave)

    const frame = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (visible) {
        // Scroll speed from Lenis when it runs, otherwise from window.scrollY.
        const lenis = getLenis()
        const v = lenis ? lenis.velocity : window.scrollY - lastY
        lastY = window.scrollY
        if (v > 0.5) dir = 1
        else if (v < -0.5) dir = -1
        const boost = Math.min(Math.abs(v) * 0.9, 14)
        const speed = hovered ? 0 : (0.045 + boost * 0.05) * dir
        const half = el.scrollWidth / 2
        x -= speed * dt
        if (x <= -half) x += half
        if (x > 0) x -= half
        el.style.transform = `translate3d(${x}px,0,0)`
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      box.removeEventListener('mouseenter', enter)
      box.removeEventListener('mouseleave', leave)
    }
  }, [])

  // The list is drawn twice so the strip can loop without a gap.
  const loop = [...items, ...items]
  return (
    <div ref={wrap} className="overflow-hidden bg-gold py-3.5 text-night">
      <p className="sr-only">{items.join('. ')}</p>
      <div ref={track} aria-hidden="true" className="flex w-max items-center will-change-transform">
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
