import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const deleted = await prisma.address.deleteMany({
    where: {
      id,
      userId: session.user.id,
    },
  })

  if (deleted.count === 0) {
    return NextResponse.json({ error: 'Address not found.' }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}
