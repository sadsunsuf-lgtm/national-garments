import { Suspense } from 'react'
import type { Metadata } from 'next'
import { TrackOrderClient } from '@/components/track-order-client'

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'See where your National Garments order is, with your order number and mobile number.',
  alternates: { canonical: '/orders/track' },
}

async function TrackOrderLoader({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const params = await searchParams
  return <TrackOrderClient initialOrderNumber={params.order ?? ''} />
}

export default function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto mb-8 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
          Nationwide Courier Tracking
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-stone-950">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Enter your order number and the mobile number used during checkout to view real-time status.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading order tracker...
          </div>
        }
      >
        <TrackOrderLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
