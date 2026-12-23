// Runs in the browser: makes a phone photo small enough for the shop.
// Also removes the hidden data in a photo, such as the place it was taken.

const FULL_MAX_SIDE = 1280
const SMALL_WIDTH = 640

export interface ShrunkPhoto {
  full: Blob
  small: Blob
  width: number
  height: number
}

async function openPhoto(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    // The decoded picture stays usable after the address is released.
    URL.revokeObjectURL(url)
  }
}

function toJpeg(source: CanvasImageSource, width: number, height: number, quality: number): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No canvas')
  ctx.fillStyle = '#ffffff' // see-through PNGs get a white background, not black
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/jpeg', quality)
  )
}

export async function shrinkPhoto(file: File): Promise<ShrunkPhoto> {
  const img = await openPhoto(file)
  const scale = Math.min(1, FULL_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const smallScale = Math.min(1, SMALL_WIDTH / width)
  const full = await toJpeg(img, width, height, 0.84)
  const small = await toJpeg(
    img,
    Math.max(1, Math.round(width * smallScale)),
    Math.max(1, Math.round(height * smallScale)),
    0.78
  )
  return { full, small, width, height }
}
