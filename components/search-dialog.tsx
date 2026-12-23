'use client'

import { Portal } from '@/components/portal'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { useScrollLock } from './motion-root'
import { formatPkr } from '@/lib/format'

interface SearchItem {
  slug: string
  title: string
  section: string
  categorySlug: string
  brand: string
  fabric: string
  minPrice: number
  sizes: string[]
  image: string
}

const POPULAR = ['Waistcoat', 'Kurta', 'Frock', 'Denim', 'Winter']

// Shared across openings so the list is only fetched once per visit.
let cache: SearchItem[] | null = null

function matches(item: SearchItem, words: string[]) {
  const hay = `${item.title} ${item.section} ${item.brand} ${item.fabric} ${item.sizes.join(' ')}`.toLowerCase()
  return words.every((w) => hay.includes(w))
}

/** Search window: popular searches, live results and arrow-key control. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<SearchItem[] | null>(cache)
  const [failed, setFailed] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  useScrollLock(open)

  useEffect(() => {
    if (!open) return
    input.current?.focus()
    if (cache) return
    fetch('/api/search')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { items: SearchItem[] }) => {
        cache = d.items
        setItems(d.items)
      })
      .catch(() => setFailed(true))
  }, [open])

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!items || words.length === 0) return []
    return items.filter((it) => matches(it, words)).slice(0, 6)
  }, [items, q])

  function go(href: string) {
    onClose()
    setQ('')
    router.push(href)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(results.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const hit = results[active]
      if (hit) go(`/products/${hit.slug}`)
      else if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`)
    }
  }

  if (!open) return null
  const trimmed = q.trim()

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search outfits">
        <div className="absolute inset-0 bg-night/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
        <div data-lenis-prevent className="relative z-10 w-full max-w-xl overflow-hidden rounded-[24px] bg-ivory shadow-2xl">
          <div className="flex items-center gap-3 border-b border-gold/40 px-5">
            <Search className="h-5 w-5 shrink-0 text-[#8A6D2C]" aria-hidden="true" />
            <label htmlFor="site-search" className="sr-only">
              Search outfits
            </label>
            <input
              ref={input}
              id="site-search"
              type="search"
              autoComplete="off"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="site-search-results"
              aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
              placeholder="Search waistcoats, frocks, sizes..."
              className="h-16 min-w-0 flex-1 bg-transparent text-base text-stone-950 placeholder:text-stone-500 focus:outline-none focus-visible:outline-none"
            />
            <button type="button" onClick={onClose} aria-label="Close search" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-700 hover:bg-stone-200/60">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-3">
            {!trimmed && (
              <div className="p-2">
                <p className="text-sm text-stone-600">Popular searches</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {POPULAR.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setQ(p)
                        setActive(0)
                        input.current?.focus()
                      }}
                      className="rounded-full border border-gold/60 bg-white px-4 py-2 text-sm text-stone-900 hover:bg-gold/15"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {trimmed && (
              <ul id="site-search-results" role="listbox" aria-label="Matching outfits">
                {results.map((it, i) => (
                  <li key={it.slug} id={`sr-${it.slug}`} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(`/products/${it.slug}`)}
                      className={`flex w-full items-center gap-4 rounded-2xl p-2 text-left ${i === active ? 'bg-white ring-1 ring-gold' : ''}`}
                    >
                      <span className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                        <ProductImage src={it.image} alt="" fill sizes="48px" className="object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium text-stone-950">{it.title}</span>
                        <span className="block text-xs text-stone-600">{it.section}</span>
                      </span>
                      <span className="font-display text-emerald-brand">{formatPkr(it.minPrice)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {trimmed && items && results.length === 0 && (
              <p className="p-4 text-sm text-stone-700">
                No outfits match &ldquo;{trimmed}&rdquo;. Try &ldquo;waistcoat&rdquo; or &ldquo;frock&rdquo;, or browse the{' '}
                <button type="button" onClick={() => go('/shop')} className="font-medium text-emerald-brand underline">
                  whole shop
                </button>
                .
              </p>
            )}
            {trimmed && !items && !failed && <p className="p-4 text-sm text-stone-600">Loading outfits...</p>}
            {failed && trimmed && (
              <p className="p-4 text-sm text-stone-700">
                Live results did not load. Press Enter to search the shop for &ldquo;{trimmed}&rdquo;.
              </p>
            )}

            {trimmed && (
              <button type="button" onClick={() => go(`/shop?q=${encodeURIComponent(trimmed)}`)} className="mt-2 w-full rounded-full bg-night px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-brand">
                See all results for &ldquo;{trimmed}&rdquo;
              </button>
            )}
          </div>
        </div>
      </div>
    </Portal>
  )
}
