'use client'

import React, { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react'

export interface CartItem {
  variantId: string
  productId: string
  productSlug: string
  title: string
  brandName: string
  size: string
  colorName: string
  colorHex: string
  image: string
  unitPricePkr: number
  quantity: number
  maxStock: number
}

interface CartContextValue {
  items: CartItem[]
  isDrawerOpen: boolean
  announcement: string
  totalItems: number
  previewSubtotalPkr: number
  openDrawer: () => void
  closeDrawer: () => void
  addItem: (item: CartItem, openBag?: boolean) => void
  updateQuantity: (variantId: string, quantity: number) => void
  removeItem: (variantId: string) => void
  clearCart: () => void
}

const STORAGE_KEY = 'ng_pakistan_cart_v1'
const EMPTY_ITEMS: CartItem[] = []
const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cachedParsed: CartItem[] = EMPTY_ITEMS

function readStoreSnapshot(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_ITEMS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) {
      return cachedParsed
    }
    cachedRaw = raw
    if (!raw) {
      cachedParsed = EMPTY_ITEMS
      return cachedParsed
    }
    const parsed = JSON.parse(raw)
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ITEMS
    return cachedParsed
  } catch {
    return EMPTY_ITEMS
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS
}

function subscribeCart(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function writeCartItems(next: CartItem[]) {
  try {
    const serialized = JSON.stringify(next)
    cachedRaw = serialized
    cachedParsed = next
    window.localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // Ignore storage quota errors
  }
  for (const listener of listeners) {
    listener()
  }
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, readStoreSnapshot, getServerSnapshot)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const addItem = useCallback((incoming: CartItem, openBag = true) => {
    const prev = readStoreSnapshot()
    const existing = prev.find((i) => i.variantId === incoming.variantId)
    const next = existing
      ? prev.map((i) =>
          i.variantId === incoming.variantId
            ? {
                ...i,
                quantity: Math.min(incoming.maxStock, Math.min(20, i.quantity + incoming.quantity)),
                maxStock: incoming.maxStock,
              }
            : i
        )
      : [...prev, { ...incoming, quantity: Math.min(incoming.maxStock, Math.max(1, incoming.quantity)) }]

    writeCartItems(next)
    setAnnouncement(`Added ${incoming.title} (${incoming.size}) to your bag.`)
    if (openBag) {
      setIsDrawerOpen(true)
    }
  }, [])

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    const prev = readStoreSnapshot()
    const next =
      quantity <= 0
        ? prev.filter((i) => i.variantId !== variantId)
        : prev.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(i.maxStock, Math.min(20, quantity)) }
              : i
          )
    writeCartItems(next)
  }, [])

  const removeItem = useCallback((variantId: string) => {
    const prev = readStoreSnapshot()
    const target = prev.find((i) => i.variantId === variantId)
    if (target) {
      setAnnouncement(`Removed ${target.title} from your bag.`)
    }
    writeCartItems(prev.filter((i) => i.variantId !== variantId))
  }, [])

  const clearCart = useCallback(() => {
    writeCartItems([])
    setAnnouncement('Shopping bag cleared.')
  }, [])

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  )

  const previewSubtotalPkr = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0),
    [items]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isDrawerOpen,
      announcement,
      totalItems,
      previewSubtotalPkr,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isDrawerOpen,
      announcement,
      totalItems,
      previewSubtotalPkr,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  )

  return (
    <CartContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
