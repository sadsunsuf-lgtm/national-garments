import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { adminUpdateOrderSchema } from '@/lib/validators'
import { canChangeOrderStatus } from '@/lib/order-status'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = adminUpdateOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid order update.' },
        { status: 400 }
      )
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    }

    const nextOrderStatus = parsed.data.orderStatus
    if (!canChangeOrderStatus(existing.orderStatus, nextOrderStatus)) {
      return NextResponse.json(
        { error: `An order that is ${existing.orderStatus} cannot be changed to ${nextOrderStatus}.` },
        { status: 400 }
      )
    }
    const nextPaymentStatus =
      parsed.data.paymentStatus ??
      (nextOrderStatus === 'DELIVERED' && existing.paymentMethod === 'COD'
        ? 'PAID'
        : existing.paymentStatus)

    const updated = await prisma.$transaction(async (tx) => {
      // Restore inventory if moving into CANCELLED from a non-cancelled order
      if (existing.orderStatus !== 'CANCELLED' && nextOrderStatus === 'CANCELLED') {
        for (const item of existing.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          })
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          orderStatus: nextOrderStatus,
          paymentStatus: nextPaymentStatus,
        },
      })
    })

    return NextResponse.json({ order: updated })
  } catch (error) {
    console.error('Admin update order error:', error)
    return NextResponse.json({ error: 'Failed to update order.' }, { status: 500 })
  }
}
