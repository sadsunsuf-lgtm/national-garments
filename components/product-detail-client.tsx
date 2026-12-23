'use client'

import React, { useMemo, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import { useRouter } from 'next/navigation'
import { Banknote, Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { useCart } from './cart-provider'
import { formatPkr } from '@/lib/format'
import { compareAtFor } from '@/lib/compare-at'

export interface ProductVariantDto {
  id: string
  sku: string
  size: string
  colorName: string
  colorHex: string
  stock: number
  priceOverridePkr: number | null
}

export interface ProductDetailDto {
  id: string
  slug: string
  title: string
  description: string
  fabric: string
  pieceCount: string
  careInstructions: string
  pricePkr: number
  compareAtPkr: number | null
  isPlaceholder: boolean
  images: string[]
  brand: {
    name: string
    slug: string
    originCity: string
  }
  category: {
    name: string
    slug: string
  }
  variants: ProductVariantDto[]
}

export function ProductDetailClient({ product }: { product: ProductDetailDto }) {
  const firstInStock =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0] ?? null

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    firstInStock?.id ?? ''
  )
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)

  const { addItem } = useCart()
  const router = useRouter()

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) ?? firstInStock,
    [product.variants, selectedVariantId, firstInStock]
  )

  // Colours in the order the catalog lists them (the pictured colour first).
  const colors = useMemo(() => {
    const seen = new Map<string, { name: string; hex: string; inStock: boolean }>()
    for (const v of product.variants) {
      const c = seen.get(v.colorName)
      if (c) c.inStock = c.inStock || v.stock > 0
      else seen.set(v.colorName, { name: v.colorName, hex: v.colorHex, inStock: v.stock > 0 })
    }
    return [...seen.values()]
  }, [product.variants])

  const selectedColor = selectedVariant?.colorName ?? colors[0]?.name ?? ''
  const sizesForColor = useMemo(
    () =>
      product.variants
        .filter((v) => v.colorName === selectedColor)
        .sort((a, b) => Number(a.size) - Number(b.size) || a.size.localeCompare(b.size)),
    [product.variants, selectedColor]
  )

  function handleSelectColor(colorName: string) {
    if (colorName === selectedColor) return
    const sameSize = product.variants.find(
      (v) => v.colorName === colorName && v.size === selectedVariant?.size && v.stock > 0
    )
    const firstAvailable =
      sameSize ??
      product.variants.find((v) => v.colorName === colorName && v.stock > 0) ??
      product.variants.find((v) => v.colorName === colorName)
    if (firstAvailable) handleSelectVariant(firstAvailable)
  }

  const displayPricePkr = selectedVariant?.priceOverridePkr ?? product.pricePkr
  const displayCompareAtPkr = compareAtFor(displayPricePkr, product)
  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0

  function handleSelectVariant(variant: ProductVariantDto) {
    setSelectedVariantId(variant.id)
    setQuantity((prev) => Math.min(Math.max(1, prev), Math.max(1, variant.stock)))
  }

  function handleAdd(goToCheckout: boolean) {
    if (!selectedVariant || selectedVariant.stock <= 0) return

    addItem(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        productSlug: product.slug,
        title: product.title,
        brandName: product.brand.name,
        size: selectedVariant.size,
        colorName: selectedVariant.colorName,
        colorHex: selectedVariant.colorHex,
        image: product.images[0],
        unitPricePkr: displayPricePkr,
        quantity,
        maxStock: selectedVariant.stock,
      },
      !goToCheckout
    )

    if (goToCheckout) {
      router.push('/checkout')
    } else {
      setAddedFeedback(true)
      window.setTimeout(() => setAddedFeedback(false), 1800)
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <ProductImage
            src={product.images[imageIndex] ?? product.images[0]}
            alt={imageIndex === 0 ? product.title : `${product.title}, photo ${imageIndex + 1}`}
            width={600}
            height={720}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
            className="aspect-[3/4] w-full bg-stone-50 object-contain"
          />
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Photos of this outfit">
            {product.images.map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`Show photo ${index + 1} of ${product.images.length}`}
                aria-pressed={index === imageIndex}
                onClick={() => setImageIndex(index)}
                className={`w-20 overflow-hidden rounded-lg border bg-white transition ${
                  index === imageIndex
                    ? 'border-[#0F4C3A] ring-2 ring-[#0F4C3A]'
                    : 'border-stone-200 hover:border-stone-500'
                }`}
              >
                <ProductImage src={src} alt="" width={160} height={213} sizes="80px" className="aspect-[3/4] w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F4C3A]">
            {product.brand.name}
          </span>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
            {product.category.name}
          </span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold text-stone-950">
          {product.title}
        </h1>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-extrabold text-stone-950">
            {formatPkr(displayPricePkr)}
          </span>
          {displayCompareAtPkr && (
            <>
              <span className="text-base text-stone-500 line-through">
                {formatPkr(displayCompareAtPkr)}
              </span>
              <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                Save {formatPkr(displayCompareAtPkr - displayPricePkr)}
              </span>
            </>
          )}
          <span className="text-xs font-medium text-stone-600">
            (Inclusive of applicable taxes)
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-stone-700">
          {product.description}
        </p>

        <div className="mt-6 space-y-4 border-t border-stone-200 pt-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800">
                Colour: <span className="normal-case text-stone-700">{selectedColor}</span>
              </span>
              {selectedVariant && (
                <span className="text-xs text-stone-600">
                  SKU: <code className="font-mono">{selectedVariant.sku}</code>
                </span>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
              {colors.map((color) => {
                const selected = color.name === selectedColor
                return (
                  <button
                    key={color.name}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={!color.inStock}
                    onClick={() => handleSelectColor(color.name)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                      selected
                        ? 'border-[#0F4C3A] bg-emerald-50 text-[#0F4C3A] ring-2 ring-[#0F4C3A]'
                        : !color.inStock
                          ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through'
                          : 'border-stone-300 bg-white text-stone-900 hover:border-stone-500'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/20"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span>{color.name}</span>
                  </button>
                )
              })}
            </div>
            {colors.length > 1 && (
              <p className="mt-1.5 text-xs text-stone-600">
                {product.images.length > 1
                  ? `The first photo shows ${colors[0].name}. See the other photos and the colour chart for more colours.`
                  : `The photo shows ${colors[0].name}. Other colours are from the colour chart.`}
              </p>
            )}

            <span className="mt-5 block text-xs font-bold uppercase tracking-wider text-stone-800">
              Size
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Size">
              {sizesForColor.map((variant) => {
                const selected = variant.id === selectedVariant?.id
                const soldOut = variant.stock <= 0
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={soldOut}
                    onClick={() => handleSelectVariant(variant)}
                    className={`min-w-12 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                      selected
                        ? 'border-[#0F4C3A] bg-[#0F4C3A] text-white'
                        : soldOut
                          ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through'
                          : 'border-stone-300 bg-white text-stone-900 hover:border-stone-500'
                    }`}
                  >
                    {variant.size}
                  </button>
                )
              })}
            </div>

            {selectedVariant && (
              <p className="mt-2 text-xs font-medium text-stone-700" aria-live="polite">
                Size <strong>{selectedVariant.size}</strong> · <strong>{selectedVariant.colorName}</strong> ·{' '}
                {selectedVariant.stock === 0 ? (
                  <span className="text-rose-700">Out of stock</span>
                ) : selectedVariant.stock <= 5 ? (
                  <span className="text-amber-800">Low stock — only {selectedVariant.stock} left</span>
                ) : (
                  <span className="text-emerald-800">In stock ({selectedVariant.stock} available)</span>
                )}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label htmlFor="qty-display" className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                Quantity
              </label>
              <div className="mt-1.5 inline-flex items-center rounded-lg border border-stone-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40 rounded-l-lg"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span id="qty-display" className="min-w-[2.75rem] text-center text-sm font-bold text-stone-950">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant?.stock ?? 1, Math.min(20, q + 1))
                    )
                  }
                  disabled={isOutOfStock || quantity >= (selectedVariant?.stock ?? 1)}
                  aria-label="Increase quantity"
                  className="p-2.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40 rounded-r-lg"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 pt-5 sm:flex-row">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#0F4C3A] bg-white px-5 py-3 text-sm font-bold text-[#0F4C3A] hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F4C3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#0B3A2C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Banknote className="h-4 w-4" aria-hidden="true" />
                <span>Buy Now with COD</span>
              </button>
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-white p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Brand</dt>
            <dd className="mt-0.5 font-medium text-stone-900">{product.brand.name}</dd>
          </div>
          {product.fabric && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Fabric</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{product.fabric}</dd>
            </div>
          )}
          {product.pieceCount && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Includes</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{product.pieceCount}</dd>
            </div>
          )}
          {product.careInstructions && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Care Guide</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{product.careInstructions}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl bg-[#F3EFE8] p-3.5 text-xs text-stone-800">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C3A]" aria-hidden="true" />
            <div>
              <strong>Nationwide Delivery:</strong> Free shipping above Rs. 5,000. Major cities Rs. 200–250.
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl bg-[#F3EFE8] p-3.5 text-xs text-stone-800">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C3A]" aria-hidden="true" />
            <div>
              <strong>Cash on Delivery:</strong> Pay in cash when your parcel arrives.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
