import { Suspense } from 'react'
import Link from 'next/link'
import { CheckCircle2, Package, Truck } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { STORE_INFO } from '@/lib/store-info'
import { getServerSession } from '@/lib/session'
import { isValidOrderAccessToken } from '@/lib/order-access'
import {
  formatPkr,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
} from '@/lib/format'

function receiptHeading(order: {
  orderStatus: string
  paymentStatus: string
  paymentMethod: string
  customerPhone: string
}) {
  if (order.orderStatus === 'CANCELLED') {
    return { eyebrow: 'Order Cancelled', note: 'This order was cancelled. Contact us on WhatsApp if this is a mistake.' }
  }
  if (order.paymentStatus === 'FAILED') {
    return { eyebrow: 'Payment Not Completed', note: 'Your payment did not go through. Contact us on WhatsApp for help.' }
  }
  if (order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus !== 'PAID') {
    return { eyebrow: 'Order Received · Awaiting Payment', note: 'Your order will be confirmed once we receive your bank transfer.' }
  }
  if (order.orderStatus === 'PENDING_CONFIRMATION') {
    return { eyebrow: 'Order Received', note: `We will message you on WhatsApp at ${order.customerPhone} to confirm your order. Please reply YES to that message.` }
  }
  return { eyebrow: 'Order Confirmed', note: '' }
}

async function OrderConfirmationContent({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ t?: string | string[] }>
}) {
  const { orderNumber } = await params
  const { t } = await searchParams
  const token = Array.isArray(t) ? t[0] : t
  const order = await prisma.order.findUnique({
    where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
    include: { items: true },
  })

  // Only the buyer (secret link or own account) and the admin may see a receipt.
  // Unknown and private orders show the same message, so numbers cannot be guessed.
  let allowed = false
  if (order) {
    if (isValidOrderAccessToken(token, order.accessTokenHash)) {
      allowed = true
    } else {
      const session = await getServerSession()
      allowed =
        session?.user?.role === 'ADMIN' ||
        Boolean(session?.user?.id && order.userId && session.user.id === order.userId)
    }
  }

  if (!order || !allowed) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <h1 className="font-serif text-2xl font-bold text-stone-950">This receipt is private</h1>
        <p className="mt-2 text-sm text-stone-600">
          Open it from the link you got after ordering, sign in to your account, or check your order with
          your mobile number.
        </p>
        <Link
          href="/orders/track"
          className="mt-5 inline-flex rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Track My Order
        </Link>
      </div>
    )
  }

  const heading = receiptHeading(order)
  const firstName = order.customerName.trim().split(/\s+/)[0]

  const orderMeta = ORDER_STATUS_META[order.orderStatus] ?? ORDER_STATUS_META.PENDING_CONFIRMATION
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? PAYMENT_STATUS_META.PENDING

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-emerald-100 p-2.5 text-[#0F4C3A]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
              {heading.eyebrow}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-stone-950 sm:text-3xl">
              {order.orderStatus === 'CANCELLED' ? `Order ${order.orderNumber}` : `Shukriya, ${firstName}!`}
            </h1>
            {heading.note && <p className="mt-1 text-sm text-stone-700">{heading.note}</p>}
            <p className="mt-1 text-sm text-stone-600">
              Order Number:{' '}
              <strong className="font-mono text-stone-950">{order.orderNumber}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <span
            className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${orderMeta.badgeClass}`}
          >
            {orderMeta.label}
          </span>
          <span
            className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-semibold ${paymentMeta.badgeClass}`}
          >
            {paymentMeta.label}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-xl bg-[#F3EFE8] p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
            Delivery Destination
          </p>
          <p className="mt-1 font-semibold text-stone-950">
            {order.shippingArea}, {order.shippingCity}
          </p>
          <p className="text-xs text-stone-700">{order.shippingProvince}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
            Payment Method
          </p>
          <p className="mt-1 font-semibold text-stone-950">
            {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
          </p>
          {order.paymentReference && (
            <p className="text-xs text-stone-700">Ref: {order.paymentReference}</p>
          )}
        </div>
      </div>

      {order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus !== 'PAID' && (
        <div className="mt-4 rounded-xl border border-emerald-900/20 bg-emerald-50 p-4 text-sm text-stone-900">
          <p className="font-bold text-[#0F4C3A]">
            Please transfer {formatPkr(order.totalPkr)} to this account:
          </p>
          <dl className="mt-2 grid gap-1 sm:grid-cols-[10rem_1fr]">
            <dt className="text-stone-600">Bank</dt>
            <dd className="font-semibold">{STORE_INFO.bank.bankName}</dd>
            <dt className="text-stone-600">Branch</dt>
            <dd className="font-semibold">{STORE_INFO.bank.branch}</dd>
            <dt className="text-stone-600">Account title</dt>
            <dd className="font-semibold">{STORE_INFO.bank.accountTitle}</dd>
            {STORE_INFO.bank.accountNumber && (
              <>
                <dt className="text-stone-600">Account number</dt>
                <dd className="font-mono font-semibold">{STORE_INFO.bank.accountNumber}</dd>
              </>
            )}
            {STORE_INFO.bank.iban && (
              <>
                <dt className="text-stone-600">IBAN</dt>
                <dd className="font-mono font-semibold">{STORE_INFO.bank.iban}</dd>
              </>
            )}
          </dl>
          <p className="mt-3 text-xs text-stone-700">
            Write your order number <strong>{order.orderNumber}</strong> in the transfer note, then send the
            payment receipt on WhatsApp to <strong>{STORE_INFO.phone}</strong> or by email to{' '}
            <a className="underline" href={`mailto:${STORE_INFO.email}`}>{STORE_INFO.email}</a>. We will confirm
            your order once the payment is received.
          </p>
        </div>
      )}

      <div className="mt-6">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-stone-800">
          <Package className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
          <span>Items Ordered</span>
        </h2>

        <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-stone-950">{item.productTitle}</p>
                <p className="text-xs text-stone-600">
                  {item.brandName} · Size {item.size} ({item.colorName}) × {item.quantity}
                </p>
              </div>
              <span className="font-bold text-stone-950">{formatPkr(item.lineTotalPkr)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-stone-700">
            <dt>Subtotal</dt>
            <dd>{formatPkr(order.subtotalPkr)}</dd>
          </div>
          {order.discountPkr > 0 && (
            <div className="flex justify-between text-emerald-800">
              <dt>Promo Discount ({order.promoCode})</dt>
              <dd>-{formatPkr(order.discountPkr)}</dd>
            </div>
          )}
          <div className="flex justify-between text-stone-700">
            <dt>Shipping ({order.shippingCity})</dt>
            <dd>{order.shippingFeePkr === 0 ? 'FREE' : formatPkr(order.shippingFeePkr)}</dd>
          </div>
          {order.codFeePkr > 0 && (
            <div className="flex justify-between text-stone-700">
              <dt>COD Cash Handling</dt>
              <dd>{formatPkr(order.codFeePkr)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-stone-200 pt-2.5 text-base font-extrabold text-stone-950">
            <dt>
              {order.paymentMethod === 'COD' ? 'Amount Due on Delivery (PKR)' : 'Total Amount (PKR)'}
            </dt>
            <dd>{formatPkr(order.totalPkr)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-6">
        <Link
          href={`/orders/track?order=${encodeURIComponent(order.orderNumber)}`}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
        >
          <Truck className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
          <span>Track Order Status</span>
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A2C]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ t?: string | string[] }>
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading order receipt...
          </div>
        }
      >
        <OrderConfirmationContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
