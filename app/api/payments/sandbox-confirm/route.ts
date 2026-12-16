import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getPaymentAdapter } from '@/lib/payments'
import type { PaymentMethodId } from '@/lib/payments/types'
import { isPaymentSandboxEnabled, isValidOrderAccessToken } from '@/lib/order-access'

const confirmSchema = z.object({
  orderNumber: z.string().trim().min(4),
  outcome: z.enum(['SUCCEED', 'FAIL']),
  accessToken: z.string().min(16),
})

export async function POST(request: Request) {
  // Test-mode only. On the live site this endpoint does not exist, so nobody can
  // mark an order as paid without paying.
  if (!isPaymentSandboxEnabled()) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  }
  try {
    const body = await request.json()
    const parsed = confirmSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payment confirmation payload.' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: parsed.data.orderNumber.toUpperCase() },
    })

    if (!order || !isValidOrderAccessToken(parsed.data.accessToken, order.accessTokenHash)) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    }

    if (order.paymentMethod === 'COD') {
      return NextResponse.json({ error: 'COD orders do not use hosted payment confirmation.' }, { status: 400 })
    }

    if (order.paymentStatus === 'PAID') {
      return NextResponse.json({
        orderNumber: order.orderNumber,
        paymentStatus: 'PAID',
        orderStatus: order.orderStatus,
        message: 'Order is already marked as paid.',
      })
    }

    const adapter = getPaymentAdapter(order.paymentMethod as PaymentMethodId)
    if (!adapter.confirmSandboxOutcome) {
      return NextResponse.json({ error: 'Unsupported hosted confirmation method.' }, { status: 400 })
    }

    const result = await adapter.confirmSandboxOutcome(order.orderNumber, parsed.data.outcome)
    const nextOrderStatus = result.paymentStatus === 'PAID' ? 'CONFIRMED' : order.orderStatus

    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: result.paymentStatus,
          paymentReference: result.providerTransactionId,
          orderStatus: nextOrderStatus,
        },
      }),
      prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: result.provider,
          method: order.paymentMethod,
          status: result.paymentStatus,
          amountPkr: order.totalPkr,
          providerTransactionId: result.providerTransactionId,
          rawPayloadSummary: result.summaryMessage,
        },
      }),
    ])

    return NextResponse.json({
      orderNumber: order.orderNumber,
      paymentStatus: result.paymentStatus,
      orderStatus: nextOrderStatus,
      message: result.summaryMessage,
    })
  } catch (error) {
    console.error('Sandbox payment confirm error:', error)
    return NextResponse.json({ error: 'Payment confirmation failed.' }, { status: 500 })
  }
}
