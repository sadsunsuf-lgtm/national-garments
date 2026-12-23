'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'

// Shows a product photo. Catalogue pictures (/images/...) go through the normal
// image resizer. Photos uploaded in the admin screen (/photos/...) already come
// in two sizes, and Cloudflare's resizer can only read files from the repository.
function uploadedPhotoLoader({ src, width }: { src: string; width: number }) {
  return width <= 640 ? `${src}?s=small` : src
}

export function ProductImage(props: ImageProps) {
  const uploaded = typeof props.src === 'string' && props.src.startsWith('/photos/')
  return uploaded ? <UploadedImage key={String(props.src)} {...props} /> : <Image {...props} alt={props.alt} />
}

function UploadedImage(props: ImageProps) {
  // On the free hosting plan a request sometimes fails; ask for the photo once more.
  const [attempt, setAttempt] = useState(0)
  return (
    <Image
      {...props}
      alt={props.alt}
      key={attempt}
      loader={uploadedPhotoLoader}
      onError={() => setAttempt((n) => (n === 0 ? 1 : n))}
    />
  )
}
