import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { COD_HANDLING_FEE_PKR, COD_WAIVER_THRESHOLD_PKR } from '@/lib/pricing'
import { getPaymentAdapter } from '@/lib/payments'
import { isValidOrderAccessToken } from '@/lib/order-access'

const switchSchema = z.object({
  orderNumber: z.string().trim().min(4),
  accessToken: z.string().min(16),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = switchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Order number and order link are required.' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: parsed.data.orderNumber.toUpperCase() },
    })

    if (!order || !isValidOrderAccessToken(parsed.data.accessToken, order.accessTokenHash)) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    }

    // Only an open order with an unfinished online payment can switch to COD.
    const isOnlineMethod = order.paymentMethod !== 'COD'
    const paymentOpen = order.paymentStatus === 'PENDING' || order.paymentStatus === 'FAILED'
    if (order.orderStatus !== 'PENDING_CONFIRMATION' || !paymentOpen || !isOnlineMethod) {
      return NextResponse.json(
        { error: 'This order can no longer be switched to Cash on Delivery.' },
        { status: 400 }
      )
    }

    const codFeePkr =
      order.subtotalPkr < COD_WAIVER_THRESHOLD_PKR ? COD_HANDLING_FEE_PKR : 0
    const nextTotalPkr = Math.max(
      0,
      order.subtotalPkr - order.discountPkr + order.shippingFeePkr + codFeePkr
    )

    const codAdapter = getPaymentAdapter('COD')
    const init = await codAdapter.initiatePayment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amountPkr: nextTotalPkr,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
    })

    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: {
          paymentMethod: 'COD',
          paymentProvider: init.provider,
          paymentStatus: init.paymentStatus,
          paymentReference: init.providerReference,
          orderStatus: 'PENDING_CONFIRMATION',
          codFeePkr,
          totalPkr: nextTotalPkr,
        },
      }),
      prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: init.provider,
          method: 'COD',
          status: init.paymentStatus,
          amountPkr: nextTotalPkr,
          providerTransactionId: init.providerReference,
          rawPayloadSummary: 'Customer switched pending/failed online payment to Cash on Delivery.',
        },
      }),
    ])

    return NextResponse.json({
      orderNumber: order.orderNumber,
      totalPkr: nextTotalPkr,
      paymentMethod: 'COD',
      paymentStatus: 'UNPAID_COD',
    })
  } catch (error) {
    console.error('Switch to COD error:', error)
    return NextResponse.json({ error: 'Unable to switch payment method to COD.' }, { status: 500 })
  }
}
