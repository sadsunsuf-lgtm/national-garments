import { Suspense } from 'react'
import { notFound, redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { HostedPaymentClient } from '@/components/hosted-payment-client'
import { isPaymentSandboxEnabled, isValidOrderAccessToken, orderReceiptPath } from '@/lib/order-access'

async function HostedPaymentLoader({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ t?: string | string[] }>
}) {
  // Test-mode payment page: only on a developer's computer, never on the live site.
  if (!isPaymentSandboxEnabled()) {
    notFound()
  }
  const { orderNumber } = await params
  const { t } = await searchParams
  const token = Array.isArray(t) ? t[0] : t
  const order = await prisma.order.findUnique({
    where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
  })

  if (!order || !token || !isValidOrderAccessToken(token, order.accessTokenHash)) {
    notFound()
  }

  if (order.paymentMethod === 'COD' || order.paymentStatus === 'PAID') {
    redirect(orderReceiptPath(order.orderNumber, token))
  }

  return (
    <HostedPaymentClient
      orderNumber={order.orderNumber}
      totalPkr={order.totalPkr}
      paymentMethod={order.paymentMethod}
      paymentReference={order.paymentReference}
      paymentStatus={order.paymentStatus}
      accessToken={token}
    />
  )
}

export default function HostedPaymentPage({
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
          <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Initializing hosted payment session...
          </div>
        }
      >
        <HostedPaymentLoader params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
