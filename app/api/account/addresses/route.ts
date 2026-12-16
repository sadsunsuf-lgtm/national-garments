import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { addressSchema } from '@/lib/validators'
import { normalizePakistanPhone } from '@/lib/pakistan'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json({ addresses })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = addressSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid address data.' },
        { status: 400 }
      )
    }

    const data = parsed.data
    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId: session.user.id },
          data: { isDefault: false },
        })
      }

      return tx.address.create({
        data: {
          userId: session.user.id,
          label: data.label,
          fullName: data.fullName,
          phone: normalizePakistanPhone(data.phone),
          city: data.city,
          province: data.province,
          area: data.area,
          streetAddress: data.streetAddress,
          postalCode: data.postalCode?.trim() || null,
          isDefault: Boolean(data.isDefault),
        },
      })
    })

    return NextResponse.json({ address }, { status: 201 })
  } catch (error) {
    console.error('Create address error:', error)
    return NextResponse.json({ error: 'Unable to save address.' }, { status: 500 })
  }
}
