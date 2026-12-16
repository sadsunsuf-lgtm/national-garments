import { Suspense } from 'react'
import { getServerSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { CheckoutClient, type SavedAddressDto } from '@/components/checkout-client'

async function CheckoutLoader() {
  const session = await getServerSession()
  let savedAddresses: SavedAddressDto[] = []

  if (session?.user?.id) {
    const rows = await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    })
    savedAddresses = rows.map((r) => ({
      id: r.id,
      label: r.label,
      fullName: r.fullName,
      phone: r.phone,
      city: r.city,
      province: r.province,
      area: r.area,
      streetAddress: r.streetAddress,
      isDefault: r.isDefault,
    }))
  }

  return (
    <CheckoutClient
      initialUser={
        session?.user
          ? {
              name: session.user.name ?? '',
              email: session.user.email ?? '',
              phone: session.user.phone ?? '',
            }
          : null
      }
      savedAddresses={savedAddresses}
    />
  )
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
          Pakistan Nationwide Checkout
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-stone-950">
          Complete Your Order
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading checkout details...
          </div>
        }
      >
        <CheckoutLoader />
      </Suspense>
    </div>
  )
}
