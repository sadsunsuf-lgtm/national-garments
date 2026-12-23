import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { MAX_FULL_BYTES, MAX_SMALL_BYTES, PHOTO_ID, isJpeg, savePhoto } from '@/lib/photo-store'

// Saves one photo. The phone has already made it small (see lib/shrink-photo.ts).
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Please sign in again.' }, { status: 403 })
  }

  try {
    const form = await request.formData()
    const id = String(form.get('id') ?? '')
    const full = form.get('full')
    const small = form.get('small')
    if (!PHOTO_ID.test(id) || !(full instanceof Blob) || !(small instanceof Blob)) {
      return NextResponse.json({ error: 'Invalid photo.' }, { status: 400 })
    }
    if (full.size > MAX_FULL_BYTES || small.size > MAX_SMALL_BYTES) {
      return NextResponse.json({ error: 'This photo is too large.' }, { status: 413 })
    }
    const fullData = Buffer.from(await full.arrayBuffer())
    const smallData = Buffer.from(await small.arrayBuffer())
    if (!isJpeg(fullData) || !isJpeg(smallData)) {
      return NextResponse.json({ error: 'Invalid photo.' }, { status: 400 })
    }
    await savePhoto(id, fullData, smallData)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Photo upload error:', error)
    return NextResponse.json({ error: 'The photo could not be saved.' }, { status: 500 })
  }
}
