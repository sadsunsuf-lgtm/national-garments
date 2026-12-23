'use client'

import { Portal } from '@/components/portal'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Eye, Minus, Plus, X } from 'lucide-react'
import { useCart } from './cart-provider'
import { useScrollLock } from './motion-root'
import { formatPkr } from '@/lib/format'
import { compareAtFor } from '@/lib/compare-at'

export interface QuickViewProduct {
  id: string
  slug: string
  title: string
  pricePkr: number
  compareAtPkr: number | null
  images: string[]
  brandName: string
  variants: {
    id: string
    size: string
    colorName: string
    colorHex: string
    stock: number
    priceOverridePkr?: number | null
  }[]
}

// Button on a product card that opens the quick view window.
export function QuickViewButton({ product }: { product: QuickViewProduct }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-night/90 px-4 py-2 text-xs font-semibold text-white opacity-100 shadow-lg backdrop-blur transition hover:bg-emerald-brand focus-visible:opacity-100 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
      >
        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        Quick view
        <span className="sr-only">: {product.title}</span>
      </button>
      {open && <QuickViewDialog product={product} onClose={() => setOpen(false)} />}
    </>
  )
}

function QuickViewDialog({ product, onClose }: { product: QuickViewProduct; onClose: () => void }) {
  const { addItem } = useCart()
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [photo, setPhoto] = useState(0)
  const [qty, setQty] = useState(1)
  useScrollLock(true)

  const colors = useMemo(() => {
    const seen = new Map<string, { name: string; hex: string; inStock: boolean }>()
    for (const v of product.variants) {
      const c = seen.get(v.colorName)
      if (c) c.inStock = c.inStock || v.stock > 0
      else seen.set(v.colorName, { name: v.colorName, hex: v.colorHex, inStock: v.stock > 0 })
    }
    return [...seen.values()]
  }, [product.variants])

  const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  const [color, setColor] = useState(firstInStock?.colorName ?? '')
  const sizes = product.variants.filter((v) => v.colorName === color)
  const [variantId, setVariantId] = useState(firstInStock?.id ?? '')
  const variant = sizes.find((v) => v.id === variantId) ?? sizes.find((v) => v.stock > 0) ?? sizes[0]
  const price = variant?.priceOverridePkr ?? product.pricePkr
  const was = compareAtFor(price, product)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setPhoto((p) => (p + 1) % product.images.length)
      if (e.key === 'ArrowLeft') setPhoto((p) => (p - 1 + product.images.length) % product.images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, product.images.length])

  function add() {
    if (!variant || variant.stock <= 0) return
    addItem(
      {
        variantId: variant.id,
        productId: product.id,
        productSlug: product.slug,
        title: product.title,
        brandName: product.brandName,
        size: variant.size,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        image: product.images[0],
        unitPricePkr: price,
        quantity: qty,
        maxStock: variant.stock,
      },
      false
    )
    setAdded(true)
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={`qv-${product.id}`}>
        <div className="absolute inset-0 bg-night/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
        <div
          data-lenis-prevent
          className="relative z-10 grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-ivory shadow-2xl sm:grid-cols-2 sm:rounded-[28px]"
        >
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-800 shadow hover:bg-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Photos */}
          <div className="relative bg-white">
            <div className="relative aspect-[3/4]">
              <ProductImage
                key={product.images[photo]}
                src={product.images[photo]}
                alt={`${product.title}, photo ${photo + 1} of ${product.images.length}`}
                fill
                sizes="(min-width: 640px) 450px, 100vw"
                className="object-contain"
              />
            </div>
            {product.images.length > 1 && (
              <>
                <button type="button" aria-label="Previous photo" onClick={() => setPhoto((p) => (p - 1 + product.images.length) % product.images.length)} className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" aria-label="Next photo" onClick={() => setPhoto((p) => (p + 1) % product.images.length)} className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-night/80 px-3 py-1 font-display text-xs text-white">
                  {String(photo + 1).padStart(2, '0')} / {String(product.images.length).padStart(2, '0')}
                </p>
              </>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col p-6 sm:p-8">
            <p className="text-sm text-[#8A6D2C]">{product.brandName}</p>
            <h2 id={`qv-${product.id}`} className="mt-1 font-display text-3xl leading-tight text-stone-950">
              {product.title}
            </h2>
            <p className="mt-3 font-display text-2xl text-emerald-brand">
              {was && <span className="mr-2 font-sans text-base text-stone-500 line-through">{formatPkr(was)}</span>}
              {formatPkr(price)}
            </p>

            {colors.length > 1 && (
              <fieldset className="mt-6">
                <legend className="text-sm font-medium text-stone-900">Colour: {color}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={c.name === color}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => {
                        setColor(c.name)
                        setAdded(false)
                      }}
                      className={`h-9 w-9 rounded-full border-2 ${c.name === color ? 'border-night ring-2 ring-gold' : 'border-white ring-1 ring-stone-300'} ${c.inStock ? '' : 'opacity-40'}`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-stone-900">Size</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock <= 0}
                    aria-pressed={variant?.id === v.id}
                    onClick={() => {
                      setVariantId(v.id)
                      setAdded(false)
                    }}
                    className={`h-11 min-w-[3rem] rounded-full border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                      variant?.id === v.id ? 'border-night bg-night text-white' : 'border-stone-300 bg-white text-stone-900 hover:border-gold'
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-stone-300 bg-white">
                <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="inline-flex h-11 w-11 items-center justify-center">
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
                  {qty}
                </span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))} className="inline-flex h-11 w-11 items-center justify-center">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={add}
                disabled={!variant || variant.stock <= 0}
                className="h-12 flex-1 rounded-full bg-gold px-6 text-[15px] font-semibold text-night transition hover:bg-[#D6B266] disabled:opacity-50"
              >
                {!variant || variant.stock <= 0 ? 'Sold out' : 'Add to bag'}
              </button>
            </div>
            <p className="mt-3 min-h-5 text-sm text-emerald-brand" role="status">
              {added ? `Added size ${variant?.size} to your bag.` : ''}
            </p>

            <Link href={`/products/${product.slug}`} className="mt-auto pt-4 text-sm font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-[6px]">
              See full details
            </Link>
          </div>
        </div>
      </div>
    </Portal>
  )
}
