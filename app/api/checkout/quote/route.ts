import { NextResponse } from 'next/server'
import { checkoutQuoteSchema } from '@/lib/validators'
import { calculateServerOrderQuote, PricingError } from '@/lib/pricing'
import { clientIp, rateLimit, sweepRateLimits, tooManyRequests } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    sweepRateLimits()
    const limit = rateLimit(`quote:${clientIp(request)}`, 60, 60 * 1000)
    if (!limit.ok) return tooManyRequests(limit.retryAfterSec)

    const body = await request.json()
    const parsed = checkoutQuoteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid quote request.' },
        { status: 400 }
      )
    }

    const quote = await calculateServerOrderQuote(parsed.data)
    return NextResponse.json({ quote })
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode })
    }
    console.error('Checkout quote error:', error)
    return NextResponse.json(
      { error: 'Unable to calculate order totals right now.' },
      { status: 500 }
    )
  }
}
