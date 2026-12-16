import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { trackOrderSchema } from '@/lib/validators'
import { normalizePakistanPhone } from '@/lib/pakistan'
import { clientIp, rateLimit, sweepRateLimits, tooManyRequests } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = trackOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid tracking lookup input.' },
        { status: 400 }
      )
    }

    const orderNumber = parsed.data.orderNumber.toUpperCase()

    // 5 tries per order number and 20 per visitor every 15 minutes.
    sweepRateLimits()
    const ip = clientIp(request)
    const byOrder = rateLimit(`track:${orderNumber}`, 5, 15 * 60 * 1000)
    const byIp = rateLimit(`track-ip:${ip}`, 20, 15 * 60 * 1000)
    if (!byOrder.ok || !byIp.ok) {
      return tooManyRequests(Math.max(byOrder.retryAfterSec, byIp.retryAfterSec))
    }
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'No order found matching that order number and phone.' },
        { status: 404 }
      )
    }

    const providedNormalized = normalizePakistanPhone(parsed.data.phone.trim())
    if (providedNormalized !== order.customerPhone) {
      return NextResponse.json(
        { error: 'No order found matching that order number and phone.' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        shippingCity: order.shippingCity,
        shippingProvince: order.shippingProvince,
        shippingArea: order.shippingArea,
        subtotalPkr: order.subtotalPkr,
        discountPkr: order.discountPkr,
        shippingFeePkr: order.shippingFeePkr,
        codFeePkr: order.codFeePkr,
        totalPkr: order.totalPkr,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        items: order.items.map((item) => ({
          id: item.id,
          productTitle: item.productTitle,
          brandName: item.brandName,
          size: item.size,
          colorName: item.colorName,
          unitPricePkr: item.unitPricePkr,
          quantity: item.quantity,
          lineTotalPkr: item.lineTotalPkr,
        })),
      },
    })
  } catch (error) {
    console.error('Track order error:', error)
    return NextResponse.json({ error: 'Unable to track order right now.' }, { status: 500 })
  }
}
