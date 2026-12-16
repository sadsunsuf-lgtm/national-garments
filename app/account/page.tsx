import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { formatPkr, ORDER_STATUS_META, PAYMENT_STATUS_META } from '@/lib/format'
import { SignOutButton } from '@/components/sign-out-button'
import { AccountAddressesClient } from '@/components/account-addresses-client'

async function AccountLoader() {
  const session = await getServerSession()
  if (!session?.user?.id) {
    redirect('/auth/login?callbackUrl=/account')
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      addresses: {
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      },
      orders: {
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      },
    },
  })

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
            {user.role === 'ADMIN' ? 'Store Administrator' : 'Customer Account'}
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-stone-950">{user.name}</h1>
          <p className="mt-1 text-sm text-stone-600">
            {user.email} {user.phone ? `· ${user.phone}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="rounded-lg bg-[#0F4C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
            >
              Open Admin Console
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <AccountAddressesClient
        initialAddresses={user.addresses.map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          phone: a.phone,
          city: a.city,
          province: a.province,
          area: a.area,
          streetAddress: a.streetAddress,
          postalCode: a.postalCode,
          isDefault: a.isDefault,
        }))}
        defaultName={user.name}
        defaultPhone={user.phone ?? ''}
      />

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-stone-950">
          Order History ({user.orders.length})
        </h2>

        {user.orders.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-sm text-stone-600">You haven&apos;t placed any orders yet.</p>
            <Link
              href="/shop"
              className="mt-4 inline-flex rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {user.orders.map((order) => {
              const oMeta =
                ORDER_STATUS_META[order.orderStatus] ?? ORDER_STATUS_META.PENDING_CONFIRMATION
              const pMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? PAYMENT_STATUS_META.PENDING
              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <Link
                        href={`/orders/confirmation/${encodeURIComponent(order.orderNumber)}`}
                        className="font-mono text-sm font-bold text-[#0F4C3A] hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-stone-600">
                        {order.shippingArea}, {order.shippingCity} · {order.items.length}{' '}
                        {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${oMeta.badgeClass}`}
                      >
                        {oMeta.label}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pMeta.badgeClass}`}
                      >
                        {pMeta.label}
                      </span>
                      <span className="text-sm font-extrabold text-stone-950">
                        {formatPkr(order.totalPkr)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                    <span>
                      {order.items.map((i) => `${i.productTitle} (${i.size})`).join(', ')}
                    </span>
                    <Link
                      href={`/orders/confirmation/${encodeURIComponent(order.orderNumber)}`}
                      className="font-semibold text-[#0F4C3A] hover:underline"
                    >
                      View Receipt →
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading your account...
          </div>
        }
      >
        <AccountLoader />
      </Suspense>
    </div>
  )
}
