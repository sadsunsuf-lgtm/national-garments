import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { createOrderSchema } from '@/lib/validators'
import { calculateServerOrderQuote, PricingError } from '@/lib/pricing'
import { normalizePakistanPhone } from '@/lib/pakistan'
import { getPaymentAdapter } from '@/lib/payments'
import { isBankTransferReady } from '@/lib/store-info'
import { createOrderAccessToken } from '@/lib/order-access'
import { clientIp, rateLimit, sweepRateLimits, tooManyRequests } from '@/lib/rate-limit'

// Most unconfirmed Cash on Delivery orders one phone number can have open at once.
const MAX_OPEN_COD_ORDERS_PER_PHONE = 3

function generateOrderNumber(): string {
  const year = new Date().getFullYear()
  const randomPart = crypto.randomInt(100000, 999999)
  return `NG-${year}-${randomPart}`
}

export async function POST(request: Request) {
  try {
    sweepRateLimits()
    const limit = rateLimit(`order:${clientIp(request)}`, 10, 60 * 60 * 1000)
    if (!limit.ok) return tooManyRequests(limit.retryAfterSec)

    const body = await request.json()
    const parsed = createOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? 'Please review your checkout details.',
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      )
    }

    const data = parsed.data
    const session = await auth()
    const userId = session?.user?.id ?? null
    const normalizedPhone = normalizePakistanPhone(data.customerPhone)

    if (data.paymentMethod === 'BANK_TRANSFER' && !isBankTransferReady()) {
      return NextResponse.json({ error: 'Bank transfer is not available yet.' }, { status: 400 })
    }

    if (data.paymentMethod === 'COD') {
      const openCodOrders = await prisma.order.count({
        where: {
          customerPhone: normalizedPhone,
          paymentMethod: 'COD',
          orderStatus: 'PENDING_CONFIRMATION',
        },
      })
      if (openCodOrders >= MAX_OPEN_COD_ORDERS_PER_PHONE) {
        return NextResponse.json(
          {
            error:
              'You already have several orders waiting for confirmation. Please contact us on WhatsApp to place another one.',
          },
          { status: 429 }
        )
      }
    }

    // Always calculate prices, discounts, shipping, and COD fee strictly on the server
    const quote = await calculateServerOrderQuote({
      items: data.items,
      shippingCity: data.shippingCity,
      shippingProvince: data.shippingProvince,
      paymentMethod: data.paymentMethod,
      promoCode: data.promoCode,
    })

    if (data.promoCode?.trim() && quote.promoError) {
      return NextResponse.json({ error: quote.promoError }, { status: 400 })
    }

    const adapter = getPaymentAdapter(data.paymentMethod)
    const orderNumber = generateOrderNumber()
    const access = createOrderAccessToken()

    const createdOrder = await prisma.$transaction(async (tx) => {
      // Atomically verify & decrement stock for every line item
      for (const item of quote.items) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        })

        if (updated.count === 0) {
          throw new PricingError(
            `Sorry, "${item.productTitle}" (${item.size}) just ran out of stock.`,
            409
          )
        }
      }

      if (quote.promoApplied) {
        await tx.promoCode.update({
          where: { code: quote.promoApplied.code },
          data: { usageCount: { increment: 1 } },
        })
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          accessTokenHash: access.hash,
          userId,
          customerName: data.customerName,
          customerEmail: data.customerEmail.toLowerCase(),
          customerPhone: normalizedPhone,
          shippingCity: data.shippingCity,
          shippingProvince: data.shippingProvince,
          shippingArea: data.shippingArea,
          shippingAddress: data.shippingAddress,
          deliveryNotes: data.deliveryNotes?.trim() || null,
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentMethod === 'COD' ? 'UNPAID_COD' : 'PENDING',
          paymentProvider: adapter.providerName,
          orderStatus: 'PENDING_CONFIRMATION',
          subtotalPkr: quote.subtotalPkr,
          discountPkr: quote.discountPkr,
          shippingFeePkr: quote.shippingFeePkr,
          codFeePkr: quote.codFeePkr,
          totalPkr: quote.totalPkr,
          promoCode: quote.promoApplied?.code ?? null,
          items: {
            create: quote.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productTitle: item.productTitle,
              brandName: item.brandName,
              sku: item.sku,
              size: item.size,
              colorName: item.colorName,
              unitPricePkr: item.unitPricePkr,
              quantity: item.quantity,
              lineTotalPkr: item.lineTotalPkr,
            })),
          },
        },
      })

      if (userId && data.saveAddress) {
        await tx.address.create({
          data: {
            userId,
            label: `${data.shippingCity} Delivery`,
            fullName: data.customerName,
            phone: normalizedPhone,
            city: data.shippingCity,
            province: data.shippingProvince,
            area: data.shippingArea,
            streetAddress: data.shippingAddress,
            isDefault: false,
          },
        })
      }

      return order
    })

    // Initiate payment through provider adapter (never touches or stores card data)
    const paymentResult = await adapter.initiatePayment({
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      amountPkr: createdOrder.totalPkr,
      customerPhone: createdOrder.customerPhone,
      customerEmail: createdOrder.customerEmail,
    })

    await prisma.$transaction([
      prisma.order.update({
        where: { id: createdOrder.id },
        data: {
          paymentStatus: paymentResult.paymentStatus,
          paymentReference: paymentResult.providerReference,
          orderStatus: paymentResult.orderStatus,
        },
      }),
      prisma.paymentTransaction.create({
        data: {
          orderId: createdOrder.id,
          provider: paymentResult.provider,
          method: paymentResult.method,
          status: paymentResult.paymentStatus,
          amountPkr: createdOrder.totalPkr,
          providerTransactionId: paymentResult.providerReference,
          rawPayloadSummary: paymentResult.summaryMessage,
        },
      }),
    ])

    return NextResponse.json(
      {
        orderNumber: createdOrder.orderNumber,
        accessToken: access.token,
        totalPkr: createdOrder.totalPkr,
        paymentMethod: createdOrder.paymentMethod,
        paymentStatus: paymentResult.paymentStatus,
        orderStatus: paymentResult.orderStatus,
        redirectUrl: paymentResult.redirectUrl,
        summaryMessage: paymentResult.summaryMessage,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode })
    }
    console.error('Create order error:', error)
    return NextResponse.json(
      { error: 'Unable to place your order right now. Please try again.' },
      { status: 500 }
    )
  }
}
