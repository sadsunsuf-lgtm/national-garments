'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Check, MessageCircle, Package, Pencil, Plus, ShoppingBag, ShieldAlert } from 'lucide-react'
import { formatPkr, ORDER_STATUS_META, PAYMENT_STATUS_META } from '@/lib/format'
import { nextOrderStatusOptions } from '@/lib/order-status'
import { ProductImage } from '@/components/product-image'

export interface AdminOrderRow {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail: string
  shippingCity: string
  shippingArea: string
  shippingProvince: string
  shippingAddress: string
  deliveryNotes: string | null
  paymentMethod: string
  paymentStatus: string
  orderStatus: string
  totalPkr: number
  createdAt: string
  itemSummary: string
  confirmWhatsAppUrl: string | null
}

export interface AdminProductRow {
  id: string
  slug: string
  title: string
  brandName: string
  image: string
  pricePkr: number
  isActive: boolean
  isFeatured: boolean
  variants: {
    id: string
    sku: string
    size: string
    colorName: string
    stock: number
  }[]
}

const ORDER_STATUS_OPTIONS = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'DISPATCHED',
  'DELIVERED',
  'CANCELLED',
] as const

const PAYMENT_STATUS_OPTIONS = [
  'UNPAID_COD',
  'PENDING',
  'PAID',
  'FAILED',
  'REFUNDED',
] as const

export function AdminDashboardClient({
  initialOrders,
  initialProducts,
  initialTab,
}: {
  initialOrders: AdminOrderRow[]
  initialProducts: AdminProductRow[]
  initialTab: 'orders' | 'inventory'
}) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders)
  const [products, setProducts] = useState<AdminProductRow[]>(initialProducts)
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>(initialTab)
  const [itemSearch, setItemSearch] = useState('')
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const totalRevenuePkr = orders
    .filter((o) => o.orderStatus !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalPkr, 0)
  const pendingCodCount = orders.filter(
    (o) => o.paymentMethod === 'COD' && o.orderStatus === 'PENDING_CONFIRMATION'
  ).length
  const lowStockVariantsCount = products.reduce(
    (count, p) => count + p.variants.filter((v) => v.stock <= 5).length,
    0
  )

  const visibleOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.orderStatus === statusFilter)

  const search = itemSearch.trim().toLowerCase()
  const visibleProducts = search
    ? products.filter((p) => `${p.title} ${p.brandName}`.toLowerCase().includes(search))
    : products

  async function handleOrderUpdate(
    orderId: string,
    orderStatus: string,
    paymentStatus: string
  ) {
    setSavingKey(orderId)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus, paymentStatus }),
      })
      const data = await res.json()
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  orderStatus: data.order.orderStatus,
                  paymentStatus: data.order.paymentStatus,
                }
              : o
          )
        )
        setFeedback(`Updated order ${data.order.orderNumber}.`)
      } else {
        setFeedback(data.error ?? 'Failed to update order.')
      }
    } catch {
      setFeedback('Network error updating order.')
    } finally {
      setSavingKey(null)
    }
  }

  async function handleStockSave(productId: string, variantId: string, stock: number) {
    setSavingKey(variantId)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId, stock }),
      })
      const data = await res.json()
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === variantId ? { ...v, stock: data.variant.stock } : v
                  ),
                }
              : p
          )
        )
        setFeedback(`Saved stock (${data.variant.stock}) for ${data.variant.sku}.`)
      } else {
        setFeedback(data.error ?? 'Failed to update stock.')
      }
    } catch {
      setFeedback('Network error updating stock.')
    } finally {
      setSavingKey(null)
    }
  }

  async function handleProductToggle(
    productId: string,
    field: 'isActive' | 'isFeatured',
    nextVal: boolean
  ) {
    setSavingKey(`${productId}-${field}`)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, [field]: nextVal }),
      })
      const data = await res.json()
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  isActive: data.product.isActive,
                  isFeatured: data.product.isFeatured,
                }
              : p
          )
        )
        setFeedback(`Updated visibility for ${data.product.title}.`)
      }
    } catch {
      setFeedback('Network error updating product.')
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className={`${activeTab === 'inventory' ? 'hidden sm:grid' : 'grid'} gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Total Orders
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-stone-950">{orders.length}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Active Gross Sales
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-[#0F4C3A]">
            {formatPkr(totalRevenuePkr)}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Pending COD Confirmation
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-amber-800">{pendingCodCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Low Stock Variants (≤ 5)
          </p>
          <p className="mt-2 font-serif text-3xl font-bold text-rose-800">
            {lowStockVariantsCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-3">
        <div className="flex gap-2" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === 'orders'
                ? 'bg-[#0F4C3A] text-white'
                : 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
            }`}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inventory'}
            onClick={() => setActiveTab('inventory')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === 'inventory'
                ? 'bg-[#0F4C3A] text-white'
                : 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Items ({products.length})</span>
          </button>
        </div>

        {feedback && (
          <p
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#0F4C3A]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{feedback}</span>
          </p>
        )}
      </div>

      {activeTab === 'orders' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold text-stone-950">Order Fulfillment</h2>
            <div className="flex items-center gap-2">
              <label htmlFor="admin-status-filter" className="text-xs font-semibold text-stone-700">
                Filter:
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-900"
              >
                <option value="ALL">All Statuses</option>
                {ORDER_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {ORDER_STATUS_META[st]?.label ?? st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {visibleOrders.map((order) => (
              <OrderRowEditor
                key={order.id}
                order={order}
                saving={savingKey === order.id}
                onSave={handleOrderUpdate}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-stone-950">
              Items &amp; Stock
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-stone-600">
              <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
              <span>Cancelling an order automatically restores variant stock.</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/admin/products/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C3A] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#0B3A2C]"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Add new item
            </Link>
            <input
              type="search"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search items"
              aria-label="Search items"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-950"
            />
          </div>

          <div className="space-y-4">
            {visibleProducts.length === 0 && <p className="text-sm text-stone-600">No item found.</p>}
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-xl border border-stone-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-4">
                    <ProductImage
                      src={product.image}
                      alt=""
                      width={60}
                      height={80}
                      sizes="60px"
                      className="h-20 w-15 shrink-0 rounded-lg border border-stone-200 object-cover object-top"
                    />
                    <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0F4C3A]">
                      {product.brandName}
                    </p>
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-serif text-lg font-bold text-stone-950 hover:underline"
                    >
                      {product.title}
                    </Link>
                    <p className="text-xs font-semibold text-stone-700">
                      {formatPkr(product.pricePkr)}
                    </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F4C3A] px-3 py-1.5 text-xs font-bold text-[#0F4C3A] hover:bg-emerald-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={savingKey === `${product.id}-isActive`}
                      onClick={() =>
                        handleProductToggle(product.id, 'isActive', !product.isActive)
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        product.isActive
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {product.isActive ? 'Active in Store' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      disabled={savingKey === `${product.id}-isFeatured`}
                      onClick={() =>
                        handleProductToggle(product.id, 'isFeatured', !product.isFeatured)
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        product.isFeatured
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {product.isFeatured ? 'Featured ★' : 'Not Featured'}
                    </button>
                  </div>
                </div>

                <details>
                  <summary className="cursor-pointer py-1 text-sm font-semibold text-stone-800">
                    Stock: {product.variants.reduce((sum, v) => sum + v.stock, 0)} pieces
                  </summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {product.variants.map((variant) => (
                    <VariantStockEditor
                      key={variant.id}
                      variant={variant}
                      saving={savingKey === variant.id}
                      onSave={(newStock) => handleStockSave(product.id, variant.id, newStock)}
                    />
                  ))}
                </div>
                </details>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function OrderRowEditor({
  order,
  saving,
  onSave,
}: {
  order: AdminOrderRow
  saving: boolean
  onSave: (orderId: string, orderStatus: string, paymentStatus: string) => void
}) {
  const [orderStatus, setOrderStatus] = useState(order.orderStatus)
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus)

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/orders/confirmation/${encodeURIComponent(order.orderNumber)}`}
              className="font-mono text-sm font-bold text-[#0F4C3A] hover:underline"
            >
              {order.orderNumber}
            </Link>
            <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-800">
              {order.paymentMethod}
            </span>
            <span className="text-sm font-extrabold text-stone-950">
              {formatPkr(order.totalPkr)}
            </span>
          </div>
          <p className="text-sm font-semibold text-stone-900">
            {order.customerName} · {order.customerPhone}
          </p>
          <p className="text-xs text-stone-600">{order.customerEmail}</p>
          <p className="text-xs text-stone-800">
            <span className="font-semibold">Ship to:</span> {order.shippingAddress}, {order.shippingArea},{' '}
            {order.shippingCity}, {order.shippingProvince}
          </p>
          {order.deliveryNotes && (
            <p className="text-xs text-amber-900">
              <span className="font-semibold">Note:</span> {order.deliveryNotes}
            </p>
          )}
          <p className="text-xs text-stone-700">{order.itemSummary}</p>
          {order.orderStatus === 'PENDING_CONFIRMATION' && order.confirmWhatsAppUrl && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2">
              <a
                href={order.confirmWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-[#1EBE5A]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Confirm on WhatsApp</span>
              </a>
              <span className="text-xs text-stone-600">
                {order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus !== 'PAID'
                  ? 'When the customer replies YES and the money has arrived, set payment to Paid and the order to Confirmed, then press Update.'
                  : 'When the customer replies YES, set the order to Confirmed and press Update.'}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label
              htmlFor={`order-status-${order.id}`}
              className="block text-[11px] font-semibold text-stone-600"
            >
              Order Status
            </label>
            <select
              id={`order-status-${order.id}`}
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value)}
              className="mt-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-900"
            >
              {nextOrderStatusOptions(order.orderStatus).map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st]?.label ?? st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`payment-status-${order.id}`}
              className="block text-[11px] font-semibold text-stone-600"
            >
              Payment Status
            </label>
            <select
              id={`payment-status-${order.id}`}
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="mt-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-900"
            >
              {PAYMENT_STATUS_OPTIONS.map((ps) => (
                <option key={ps} value={ps}>
                  {PAYMENT_STATUS_META[ps]?.label ?? ps}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(order.id, orderStatus, paymentStatus)}
            className="rounded-lg bg-[#0F4C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  )
}

function VariantStockEditor({
  variant,
  saving,
  onSave,
}: {
  variant: { id: string; sku: string; size: string; colorName: string; stock: number }
  saving: boolean
  onSave: (stock: number) => void
}) {
  const [stock, setStock] = useState(variant.stock)

  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs">
      <p className="font-mono font-bold text-stone-900">{variant.sku}</p>
      <p className="text-stone-600">
        {variant.size} · {variant.colorName}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <label htmlFor={`stock-${variant.id}`} className="sr-only">
          Stock for {variant.sku}
        </label>
        <input
          id={`stock-${variant.id}`}
          type="number"
          min={0}
          max={9999}
          value={stock}
          onChange={(e) => setStock(Math.max(0, Number(e.target.value) || 0))}
          className="w-20 rounded border border-stone-300 bg-white px-2 py-1 text-xs font-bold text-stone-900"
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(stock)}
          className="rounded bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {saving ? '...' : 'Save'}
        </button>
      </div>
    </div>
  )
}
