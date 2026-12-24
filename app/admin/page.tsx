import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { orderConfirmationWhatsAppUrl } from '@/lib/order-whatsapp'
import { parseImagesJson } from '@/lib/format'
import { AdminDashboardClient } from '@/components/admin-dashboard-client'

async function AdminLoader({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  const session = await getServerSession()
  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/admin')
  }

  if (session.user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <h1 className="font-serif text-2xl font-bold text-stone-950">Admin Access Required</h1>
        <p className="mt-2 text-sm text-stone-600">
          Your account ({session.user.email}) does not have administrator privileges.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return to Storefront
        </Link>
      </div>
    )
  }

  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    }),
    prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        brand: true,
        variants: { orderBy: { sku: 'asc' } },
      },
    }),
  ])

  return (
    <AdminDashboardClient
      initialTab={tab === 'items' ? 'inventory' : 'orders'}
      initialOrders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        customerEmail: o.customerEmail,
        shippingCity: o.shippingCity,
        shippingArea: o.shippingArea,
        shippingProvince: o.shippingProvince,
        shippingAddress: o.shippingAddress,
        deliveryNotes: o.deliveryNotes,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
        totalPkr: o.totalPkr,
        createdAt: o.createdAt.toISOString(),
        itemSummary: o.items
          .map((i) => `${i.productTitle} (${i.size} × ${i.quantity})`)
          .join(', '),
        confirmWhatsAppUrl: orderConfirmationWhatsAppUrl(o),
      }))}
      initialProducts={products.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        brandName: p.brand.name,
        image: parseImagesJson(p.imagesJson)[0],
        pricePkr: p.pricePkr,
        isActive: p.isActive,
        isFeatured: p.isFeatured,
        variants: p.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          size: v.size,
          colorName: v.colorName,
          stock: v.stock,
        })),
      }))}
    />
  )
}

export default function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
            Store Operations
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-950">
            Admin Console
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[#0F4C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
          >
            Add new item
          </Link>
          <Link
            href="/shop"
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100"
          >
            View Live Storefront
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading admin operations...
          </div>
        }
      >
        <AdminLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
