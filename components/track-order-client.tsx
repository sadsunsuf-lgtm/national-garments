'use client'

import React, { useState } from 'react'
import { AlertCircle, CheckCircle2, PackageSearch, Truck } from 'lucide-react'
import {
  formatPkr,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
} from '@/lib/format'

interface TrackedOrderDto {
  orderNumber: string
  orderStatus: string
  paymentMethod: string
  paymentStatus: string
  shippingCity: string
  shippingProvince: string
  shippingArea: string
  subtotalPkr: number
  discountPkr: number
  shippingFeePkr: number
  codFeePkr: number
  totalPkr: number
  createdAt: string
  updatedAt: string
  items: {
    id: string
    productTitle: string
    brandName: string
    size: string
    colorName: string
    unitPricePkr: number
    quantity: number
    lineTotalPkr: number
  }[]
}

const TIMELINE_STEPS = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'DISPATCHED',
  'DELIVERED',
] as const

export function TrackOrderClient({ initialOrderNumber }: { initialOrderNumber: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber)
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [order, setOrder] = useState<TrackedOrderDto | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setOrder(null)
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, phone }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Order not found.')
      } else {
        setOrder(data.order)
      }
    } catch {
      setError('Network error while checking order status.')
    } finally {
      setLoading(false)
    }
  }

  const currentStepIndex = order
    ? TIMELINE_STEPS.indexOf(order.orderStatus as (typeof TIMELINE_STEPS)[number])
    : -1

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <PackageSearch className="h-5 w-5 text-[#0F4C3A]" aria-hidden="true" />
          <h2 className="font-serif text-xl font-bold text-stone-950">
            Find Your Order
          </h2>
        </div>

        <p className="text-xs text-stone-600">
          Enter your order number and the full mobile number you used at checkout.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="track-order-number" className="block text-xs font-semibold text-stone-800">
              Order Number *
            </label>
            <input
              id="track-order-number"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. NG-2026-123456"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm uppercase text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-stone-800">
              Mobile Number Used at Checkout *
            </label>
            <input
              id="track-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 03001234567"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-900">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A2C] disabled:opacity-60"
        >
          <Truck className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Checking...' : 'Track Order'}</span>
        </button>
      </form>

      {order && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <p className="font-mono text-sm font-bold text-[#0F4C3A]">{order.orderNumber}</p>
              <p className="mt-1 text-sm text-stone-700">
                Shipping to: <strong>{order.shippingArea}, {order.shippingCity}</strong> ({order.shippingProvince})
              </p>
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  (ORDER_STATUS_META[order.orderStatus] ?? ORDER_STATUS_META.PENDING_CONFIRMATION)
                    .badgeClass
                }`}
              >
                {(ORDER_STATUS_META[order.orderStatus] ?? ORDER_STATUS_META.PENDING_CONFIRMATION).label}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  (PAYMENT_STATUS_META[order.paymentStatus] ?? PAYMENT_STATUS_META.PENDING).badgeClass
                }`}
              >
                {(PAYMENT_STATUS_META[order.paymentStatus] ?? PAYMENT_STATUS_META.PENDING).label}
              </span>
            </div>
          </div>

          {order.orderStatus !== 'CANCELLED' ? (
            <ol className="grid gap-3 sm:grid-cols-4">
              {TIMELINE_STEPS.map((step, index) => {
                const reached = currentStepIndex >= index
                const meta = ORDER_STATUS_META[step]
                return (
                  <li
                    key={step}
                    className={`rounded-xl border p-3 text-xs ${
                      reached
                        ? 'border-[#0F4C3A] bg-emerald-50/70 text-stone-950'
                        : 'border-stone-200 bg-stone-50 text-stone-500'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2
                        className={`h-4 w-4 ${reached ? 'text-[#0F4C3A]' : 'text-stone-400'}`}
                        aria-hidden="true"
                      />
                      <span>{meta.label}</span>
                    </div>
                  </li>
                )
              })}
            </ol>
          ) : (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              This order was cancelled and inventory has been restored.
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Order Items &amp; PKR Breakdown
            </h3>
            <ul className="mt-2 divide-y divide-stone-100 border-y border-stone-200">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between py-2.5 text-sm">
                  <span>
                    <strong>{item.productTitle}</strong> ({item.size}, {item.colorName}) × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatPkr(item.lineTotalPkr)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-stone-950">
              <span>{PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}</span>
              <span>Total: {formatPkr(order.totalPkr)}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
