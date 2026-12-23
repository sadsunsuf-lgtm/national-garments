import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { createAdminProduct } from '@/lib/admin-products'
import { adminProductFailure, cleanUpPhotos } from '@/lib/admin-api'
import { adminProductSchema } from '@/lib/validators'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Please sign in again.' }, { status: 403 })
  }
  try {
    const body = await request.json()
    const parsed = adminProductSchema.safeParse(body)
    if (!parsed.success || !/^[a-f0-9]{32}$/.test(String(body.id))) {
      return NextResponse.json({ error: parsed.error?.issues[0]?.message ?? 'Invalid item.' }, { status: 400 })
    }
    const product = await createAdminProduct(body.id, parsed.data)
    await cleanUpPhotos()
    return NextResponse.json({ product })
  } catch (error) {
    return adminProductFailure(error)
  }
}
