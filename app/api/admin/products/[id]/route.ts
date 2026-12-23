import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { deleteAdminProduct, updateAdminProduct } from '@/lib/admin-products'
import { adminProductFailure, cleanUpPhotos } from '@/lib/admin-api'
import { adminProductSchema } from '@/lib/validators'

type Context = { params: Promise<{ id: string }> }

async function isAdmin() {
  const session = await auth()
  return session?.user?.role === 'ADMIN'
}

export async function PUT(request: Request, context: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Please sign in again.' }, { status: 403 })
  try {
    const { id } = await context.params
    const parsed = adminProductSchema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid item.' }, { status: 400 })
    }
    const product = await updateAdminProduct(id, parsed.data)
    await cleanUpPhotos()
    return NextResponse.json({ product })
  } catch (error) {
    return adminProductFailure(error)
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Please sign in again.' }, { status: 403 })
  try {
    const { id } = await context.params
    await deleteAdminProduct(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return adminProductFailure(error)
  }
}
