'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Sizes the client sells (prisma/kids-catalog.ts): girls 18 to 28, boys 14 to 30.
const OPTIONS = {
  girls: { label: 'Girl', note: 'Baby Flora', sizes: ['18', '20', '22', '24', '26', '28'] },
  boys: { label: 'Boy', note: 'Kurta and waistcoat', sizes: ['14', '16', '18', '20', '22', '24', '26', '28', '30'] },
} as const

type Who = keyof typeof OPTIONS

export function SizeFinder() {
  const router = useRouter()
  const [who, setWho] = useState<Who>('girls')
  const [size, setSize] = useState('')

  function choose(next: Who) {
    setWho(next)
    setSize('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams({ category: who })
    if (size) params.set('size', size)
    router.push(`/shop?${params.toString()}`)
  }

  return (
    <form
      onSubmit={submit}
      aria-labelledby="size-finder-heading"
      className="relative rounded-[28px] border border-gold/40 bg-ivory p-6 shadow-[0_30px_60px_-30px_rgba(11,51,40,0.55)] sm:p-8 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8"
    >
      <div className="lg:col-span-4">
        <h2 id="size-finder-heading" className="font-display text-3xl text-stone-950 sm:text-4xl">
          Find the right fit
        </h2>
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-stone-700">
          Pick who it is for and their size, and we&apos;ll show the outfits we have in stock.
        </p>
      </div>

      <fieldset className="mt-6 lg:col-span-3 lg:mt-0">
        <legend className="float-left w-full text-sm font-medium text-stone-800">
          <span className="mr-1.5 text-gold">1</span>Who is it for?
        </legend>
        <div className="clear-both grid grid-cols-2 gap-2 pt-2">
          {(Object.keys(OPTIONS) as Who[]).map((key) => {
            const selected = who === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => choose(key)}
                aria-pressed={selected}
                className={`flex h-16 flex-col justify-center rounded-2xl border px-4 text-left transition ${
                  selected
                    ? 'border-night bg-night text-white'
                    : 'border-stone-300 bg-white text-stone-900 hover:border-gold'
                }`}
              >
                <span className="block text-[15px] font-semibold">{OPTIONS[key].label}</span>
                <span className={`block text-xs ${selected ? 'text-gold-soft' : 'text-stone-500'}`}>
                  {OPTIONS[key].note}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-5 lg:col-span-2 lg:mt-0">
        <label htmlFor="size-finder-size" className="block text-sm font-medium text-stone-800">
          <span className="mr-1.5 text-gold">2</span>Size
        </label>
        <select
          id="size-finder-size"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="mt-2 block h-16 w-full rounded-2xl border border-stone-300 bg-white px-4 text-[15px] text-stone-900 focus:border-gold focus:outline-none"
        >
          <option value="">Any size</option>
          {OPTIONS[who].sizes.map((s) => (
            <option key={s} value={s}>
              Size {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 lg:col-span-3 lg:mt-0">
        <button
          type="submit"
          className="h-16 w-full rounded-full bg-night px-6 text-[15px] font-semibold text-white transition hover:bg-emerald-brand"
        >
          Show {who === 'girls' ? 'girls' : 'boys'}&apos; outfits
        </button>
      </div>
    </form>
  )
}
