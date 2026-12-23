import { readPhoto } from '@/lib/photo-store'

// Public address of an uploaded product photo:
//   /photos/<id>-<width>x<height>            up to 1280 px
//   /photos/<id>-<width>x<height>?s=small    up to 640 px wide
// A photo never changes under the same address, so it is cached for a year.
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const match = /^([a-f0-9]{32})-\d{1,5}x\d{1,5}$/.exec(id)
  if (!match) return new Response('Not found', { status: 404 })
  const size = new URL(request.url).searchParams.get('s') === 'small' ? 'small' : 'full'

  try {
    const data = await readPhoto(match[1], size)
    if (!data) return new Response('Not found', { status: 404 })
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(data.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('Photo read error:', error)
    return new Response('Photo unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
