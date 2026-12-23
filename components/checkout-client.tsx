'use client'

import React, { useEffect, useState } from 'react'
import { ProductImage } from '@/components/product-image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Banknote, CheckCircle2, Lock, Tag, Truck } from 'lucide-react'
import { useCart } from './cart-provider'
import { formatPkr } from '@/lib/format'
import { OTHER_CITY, PAKISTAN_PROVINCES, citiesForProvince } from '@/lib/pakistan'
import { PAYMENT_METHOD_OPTIONS } from '@/lib/payments'
import type { PaymentMethodId } from '@/lib/payments/types'
import type { ServerOrderQuote } from '@/lib/pricing'

export interface SavedAddressDto {
  id: string
  label: string
  fullName: string
  phone: string
  city: string
  province: string
  area: string
  streetAddress: string
  isDefault: boolean
}

export function CheckoutClient({
  initialUser,
  savedAddresses,
}: {
  initialUser: { name: string; email: string; phone: string } | null
  savedAddresses: SavedAddressDto[]
}) {
  const { items, clearCart } = useCart()
  const router = useRouter()

  const defaultAddr =
    savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null

  const [customerName, setCustomerName] = useState(
    defaultAddr?.fullName ?? initialUser?.name ?? ''
  )
  const [customerEmail, setCustomerEmail] = useState(initialUser?.email ?? '')
  const [customerPhone, setCustomerPhone] = useState(
    defaultAddr?.phone ?? initialUser?.phone ?? ''
  )
  const [shippingProvince, setShippingProvince] = useState(
    defaultAddr?.province ?? 'Punjab'
  )
  const [selectedCityOption, setSelectedCityOption] = useState<string>(() => {
    const c = defaultAddr?.city ?? 'Lahore'
    return citiesForProvince(defaultAddr?.province ?? 'Punjab').includes(c) ? c : OTHER_CITY
  })
  const [customCity, setCustomCity] = useState(() => {
    const c = defaultAddr?.city ?? ''
    return c && !citiesForProvince(defaultAddr?.province ?? 'Punjab').includes(c) ? c : ''
  })
  const cityOptions = citiesForProvince(shippingProvince)

  function handleProvinceChange(province: string) {
    setShippingProvince(province)
    // Keep the city only if it belongs to the new province.
    if (!citiesForProvince(province).includes(selectedCityOption)) {
      setSelectedCityOption(citiesForProvince(province)[0])
    }
  }
  const [shippingArea, setShippingArea] = useState(defaultAddr?.area ?? '')
  const [shippingAddress, setShippingAddress] = useState(
    defaultAddr?.streetAddress ?? ''
  )
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [saveAddress, setSaveAddress] = useState(false)

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('COD')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromoCode, setAppliedPromoCode] = useState('')

  const [quote, setQuote] = useState<ServerOrderQuote | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [quoteError, setQuoteError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const effectiveCity =
    selectedCityOption === 'Other City / Town'
      ? customCity.trim() || 'Other'
      : selectedCityOption

  useEffect(() => {
    if (items.length === 0) return

    const controller = new AbortController()
    const run = async () => {
      try {
        const res = await fetch('/api/checkout/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
            shippingCity: effectiveCity,
            shippingProvince,
            paymentMethod,
            promoCode: appliedPromoCode || null,
          }),
        })
        const data = await res.json()
        if (controller.signal.aborted) return
        if (!res.ok) {
          setQuoteError(data.error ?? 'Unable to verify pricing.')
          setQuote(null)
        } else {
          setQuoteError(null)
          setQuote(data.quote)
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return
        setQuoteError('Network error while calculating your total.')
      } finally {
        if (!controller.signal.aborted) {
          setQuoteLoading(false)
        }
      }
    }

    const timer = window.setTimeout(() => {
      setQuoteLoading(true)
      void run()
    }, 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [items, effectiveCity, shippingProvince, paymentMethod, appliedPromoCode])

  function handleApplySavedAddress(addr: SavedAddressDto) {
    setCustomerName(addr.fullName)
    setCustomerPhone(addr.phone)
    setShippingProvince(addr.province)
    if (citiesForProvince(addr.province).includes(addr.city)) {
      setSelectedCityOption(addr.city)
      setCustomCity('')
    } else {
      setSelectedCityOption(OTHER_CITY)
      setCustomCity(addr.city)
    }
    setShippingArea(addr.area)
    setShippingAddress(addr.streetAddress)
  }

  function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault()
    setAppliedPromoCode(promoInput.trim().toUpperCase())
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          customerName,
          customerEmail,
          customerPhone,
          shippingCity: effectiveCity,
          shippingProvince,
          shippingArea,
          shippingAddress,
          deliveryNotes,
          paymentMethod,
          promoCode: quote?.promoApplied?.code ?? (appliedPromoCode || null),
          saveAddress: Boolean(initialUser && saveAddress),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error ?? 'Could not complete order. Please check your details.')
        setSubmitting(false)
        return
      }

      clearCart()
      if (data.redirectUrl) {
        router.push(data.redirectUrl)
      } else {
        const receipt = `/orders/confirmation/${encodeURIComponent(data.orderNumber)}`
        router.push(data.accessToken ? `${receipt}?t=${encodeURIComponent(data.accessToken)}` : receipt)
      }
    } catch {
      setSubmitError('Network error while placing order. Please try again.')
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <h1 className="font-serif text-2xl font-bold text-stone-950">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-stone-600">
          Add garments to your bag before proceeding to Cash on Delivery checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-lg bg-[#0F4C3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B3A2C]"
        >
          Browse Collection
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form onSubmit={handleSubmitOrder} className="space-y-6 lg:col-span-7" noValidate>
        {savedAddresses.length > 0 && (
          <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-bold text-stone-950">Use a Saved Address</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => handleApplySavedAddress(addr)}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-left text-xs hover:border-[#0F4C3A] hover:bg-emerald-50"
                >
                  <span className="block font-bold text-stone-900">{addr.label}</span>
                  <span className="text-stone-600">
                    {addr.area}, {addr.city}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-stone-950">
              1. Contact &amp; Pakistan Delivery Address
            </h2>
            <span className="text-xs font-medium text-stone-600">Guest COD Supported</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="block text-xs font-semibold text-stone-800">
                Full Name *
              </label>
              <input
                id="customerName"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ayesha Siddiqui"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="customerPhone" className="block text-xs font-semibold text-stone-800">
                Pakistani Mobile Number *
              </label>
              <input
                id="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="03001234567 or +923001234567"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
              <p className="mt-1 text-[11px] text-stone-500">
                Used by the courier rider and for order tracking.
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="customerEmail" className="block text-xs font-semibold text-stone-800">
              Email Address *
            </label>
            <input
              id="customerEmail"
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.pk"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="shippingProvince" className="block text-xs font-semibold text-stone-800">
                Province / Territory *
              </label>
              <select
                id="shippingProvince"
                value={shippingProvince}
                onChange={(e) => handleProvinceChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              >
                {PAKISTAN_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shippingCity" className="block text-xs font-semibold text-stone-800">
                City *
              </label>
              <select
                id="shippingCity"
                value={selectedCityOption}
                onChange={(e) => setSelectedCityOption(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              >
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedCityOption === 'Other City / Town' && (
            <div>
              <label htmlFor="customCity" className="block text-xs font-semibold text-stone-800">
                Enter Your City / Tehsil *
              </label>
              <input
                id="customCity"
                required
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="e.g. Mirpur, Swat, Vehari"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
            </div>
          )}

          <div>
            <label htmlFor="shippingArea" className="block text-xs font-semibold text-stone-800">
              Area / Sector / Town *
            </label>
            <input
              id="shippingArea"
              required
              value={shippingArea}
              onChange={(e) => setShippingArea(e.target.value)}
              placeholder="e.g. DHA Phase 6, Gulshan-e-Iqbal Block 13, Sector F-10"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="shippingAddress" className="block text-xs font-semibold text-stone-800">
              Complete Street &amp; House / Flat Address *
            </label>
            <textarea
              id="shippingAddress"
              required
              rows={2}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="House/Apartment no., street, nearby landmark"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="deliveryNotes" className="block text-xs font-semibold text-stone-800">
              Rider Instructions (Optional)
            </label>
            <input
              id="deliveryNotes"
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="e.g. Call before arriving, leave with guard"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>

          {initialUser && (
            <label className="flex items-center gap-2 text-xs font-medium text-stone-800">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 text-[#0F4C3A]"
              />
              <span>Save this delivery address to my account</span>
            </label>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-stone-950">
              2. Payment Method
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Pay in cash when your parcel arrives, or by bank transfer if it is offered below.
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="sr-only">Choose payment method</legend>
            {PAYMENT_METHOD_OPTIONS.map((option) => {
              const checked = paymentMethod === option.id
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    checked
                      ? 'border-[#0F4C3A] bg-emerald-50/50 ring-1 ring-[#0F4C3A]'
                      : 'border-stone-200 bg-white hover:border-stone-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.id}
                    checked={checked}
                    onChange={() => setPaymentMethod(option.id)}
                    className="mt-1 h-4 w-4 text-[#0F4C3A]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-stone-950">{option.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          option.isPlaceholder
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-[#0F4C3A] text-white'
                        }`}
                      >
                        {option.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">{option.subtitle}</p>
                  </div>
                </label>
              )
            })}
          </fieldset>
        </section>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || quoteLoading || !quote}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C3A] px-6 py-4 text-base font-bold text-white shadow-sm hover:bg-[#0B3A2C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {paymentMethod === 'COD' || paymentMethod === 'BANK_TRANSFER' ? (
            <Banknote className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Lock className="h-5 w-5" aria-hidden="true" />
          )}
          <span>
            {submitting
              ? 'Placing Order...'
              : quote
                ? paymentMethod === 'COD'
                  ? `Place COD Order · ${formatPkr(quote.totalPkr)}`
                  : paymentMethod === 'BANK_TRANSFER'
                    ? `Place Order · Pay by Bank Transfer · ${formatPkr(quote.totalPkr)}`
                    : `Continue to Hosted Payment · ${formatPkr(quote.totalPkr)}`
                : 'Calculating Total...'}
          </span>
        </button>
      </form>

      <aside className="lg:col-span-5">
        <div className="sticky top-28 space-y-5 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-stone-950">Order Summary</h2>

          {quoteLoading && (
            <p className="text-xs font-medium text-stone-600" aria-live="polite">
              Updating your total...
            </p>
          )}

          {quoteError && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
              {quoteError}
            </div>
          )}

          <ul className="divide-y divide-stone-100">
            {(quote?.items ?? []).map((item) => (
              <li key={item.variantId} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <ProductImage
                    src={item.image}
                    alt={item.productTitle}
                    width={48}
                    height={56}
                    className="h-14 w-12 rounded border border-stone-200 object-cover"
                  />
                  <div>
                    <p className="font-semibold text-stone-900">{item.productTitle}</p>
                    <p className="text-xs text-stone-600">
                      {item.size} · {item.colorName} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-stone-950">{formatPkr(item.lineTotalPkr)}</span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleApplyPromo} className="flex gap-2 border-t border-stone-200 pt-4">
            <label htmlFor="promo-code-input" className="sr-only">
              Promo Code
            </label>
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
              <input
                id="promo-code-input"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code"
                className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm uppercase text-stone-900"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-stone-300 bg-stone-100 px-4 py-2 text-xs font-bold text-stone-900 hover:bg-stone-200"
            >
              Apply
            </button>
          </form>

          {quote?.promoError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {quote.promoError}
            </p>
          )}
          {quote?.promoApplied && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                Applied {quote.promoApplied.code}: -{formatPkr(quote.promoApplied.discountPkr)}
              </span>
            </p>
          )}

          {quote && (
            <dl className="space-y-2.5 border-t border-stone-200 pt-4 text-sm">
              <div className="flex justify-between text-stone-700">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-stone-900">{formatPkr(quote.subtotalPkr)}</dd>
              </div>
              {quote.discountPkr > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <dt>Promo Discount</dt>
                  <dd className="font-semibold">-{formatPkr(quote.discountPkr)}</dd>
                </div>
              )}
              <div className="flex justify-between text-stone-700">
                <dt className="flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delivery ({effectiveCity})</span>
                </dt>
                <dd className="font-semibold text-stone-900">
                  {quote.shippingFeePkr === 0 ? 'FREE' : formatPkr(quote.shippingFeePkr)}
                </dd>
              </div>
              {quote.codFeePkr > 0 && (
                <div className="flex justify-between text-stone-700">
                  <dt>COD Cash Handling (under Rs. 2,500)</dt>
                  <dd className="font-semibold text-stone-900">{formatPkr(quote.codFeePkr)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-extrabold text-stone-950">
                <dt>Total Payable (PKR)</dt>
                <dd>{formatPkr(quote.totalPkr)}</dd>
              </div>
            </dl>
          )}
        </div>
      </aside>
    </div>
  )
}
