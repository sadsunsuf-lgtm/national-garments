import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { adminToggleProductSchema, adminUpdateVariantStockSchema } from '@/lib/validators'

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()

    if ('variantId' in body) {
      const parsed = adminUpdateVariantStockSchema.safeParse(body)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'Invalid stock payload.' },
          { status: 400 }
        )
      }

      const variant = await prisma.productVariant.update({
        where: { id: parsed.data.variantId },
        data: { stock: parsed.data.stock },
      })

      return NextResponse.json({ variant })
    }

    if ('productId' in body) {
      const parsed = adminToggleProductSchema.safeParse(body)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'Invalid product toggle payload.' },
          { status: 400 }
        )
      }

      const product = await prisma.product.update({
        where: { id: parsed.data.productId },
        data: {
          ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
          ...(parsed.data.isFeatured !== undefined ? { isFeatured: parsed.data.isFeatured } : {}),
        },
      })

      // Remember the change, so a later seed does not undo it.
      await prisma.product.updateMany({
        where: { id: product.id, origin: 'CATALOG' },
        data: { origin: 'CATALOG_EDITED' },
      })

      return NextResponse.json({ product })
    }

    return NextResponse.json({ error: 'Unsupported inventory update payload.' }, { status: 400 })
  } catch (error) {
    console.error('Admin inventory error:', error)
    return NextResponse.json({ error: 'Failed to update inventory.' }, { status: 500 })
  }
}
