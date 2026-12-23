'use client'

import React, { useEffect } from 'react'
import { ProductImage } from '@/components/product-image'
import Link from 'next/link'
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { useCart } from './cart-provider'
import { useScrollLock } from './motion-root'
import { formatPkr } from '@/lib/format'

const FREE_SHIPPING_PKR = 5000

export function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, previewSubtotalPkr, totalItems } =
    useCart()
  useScrollLock(isDrawerOpen)

  useEffect(() => {
    if (!isDrawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDrawerOpen, closeDrawer])

  if (!isDrawerOpen) return null

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_PKR - previewSubtotalPkr)
  const progressPercent = Math.min(100, Math.round((previewSubtotalPkr / FREE_SHIPPING_PKR) * 100))

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside data-lenis-prevent className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-stone-200">
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0F4C3A]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-serif text-lg font-bold text-stone-900">
              Your Shopping Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 hover:text-stone-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-stone-200 bg-[#F3EFE8] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-800">
            <Truck className="h-4 w-4 text-[#0F4C3A] shrink-0" aria-hidden="true" />
            {remainingForFreeShipping === 0 ? (
              <span>You unlocked FREE nationwide shipping across Pakistan.</span>
            ) : (
              <span>
                Add <strong>{formatPkr(remainingForFreeShipping)}</strong> more for FREE shipping.
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-300">
            <div
              className="h-full rounded-full bg-[#0F4C3A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-stone-200 p-4 text-stone-700">
                <ShoppingBag className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-stone-900">
                Your bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-stone-600">
                Explore Baby Flora outfits for girls and kurta shalwar sets for boys.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A2C]"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-200">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={closeDrawer}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.title}
                      width={80}
                      height={96}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0F4C3A]">
                        {item.brandName}
                      </p>
                      <Link
                        href={`/products/${item.productSlug}`}
                        onClick={closeDrawer}
                        className="mt-0.5 block text-sm font-semibold text-stone-900 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-xs text-stone-600">
                        Size: {item.size} · {item.colorName}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="p-1.5 text-stone-700 hover:bg-stone-100 rounded-l-lg"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2rem] text-center text-xs font-semibold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="p-1.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40 rounded-r-lg"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-stone-900">
                          {formatPkr(item.unitPricePkr * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Remove ${item.title} from bag`}
                          className="rounded p-1 text-stone-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-700">Estimated Subtotal</span>
              <span className="text-base font-bold text-stone-950">
                {formatPkr(previewSubtotalPkr)}
              </span>
            </div>
            <p className="text-xs text-stone-600">
              Shipping and the final total are shown at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
              >
                Keep Shopping
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center rounded-lg bg-[#0F4C3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A2C]"
              >
                Checkout (COD)
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
