import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { ProductForm } from '@/components/admin/product-form'

export const metadata: Metadata = { title: 'Add item', robots: { index: false } }

export default async function NewProductPage() {
  const session = await getServerSession()
  if (!session?.user) redirect('/auth/login?callbackUrl=/admin/products/new')
  if (session.user.role !== 'ADMIN') redirect('/admin')
  return <ProductForm />
}
