'use client'

import { createPortal } from 'react-dom'

// Windows (search, quick view, photo viewer) are drawn at the end of <body>,
// so a parent with a blur, transform or animation can't clip them.
// They only open after a click, so document is always there.
export function Portal({ children }: { children: React.ReactNode }) {
  if (typeof document === 'undefined') return null
  return createPortal(children, document.body)
}
