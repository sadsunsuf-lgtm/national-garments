import crypto from 'node:crypto'

// Each order gets a secret link token. Only its hash is stored.
export function createOrderAccessToken() {
  const token = crypto.randomBytes(24).toString('base64url')
  return { token, hash: hashOrderAccessToken(token) }
}

export function hashOrderAccessToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function isValidOrderAccessToken(token: string | null | undefined, storedHash: string | null) {
  if (!token || !storedHash) return false
  const a = Buffer.from(hashOrderAccessToken(token), 'hex')
  const b = Buffer.from(storedHash, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function orderReceiptPath(orderNumber: string, token?: string | null) {
  const base = `/orders/confirmation/${encodeURIComponent(orderNumber)}`
  return token ? `${base}?t=${encodeURIComponent(token)}` : base
}

// Test-mode payment pages only work on a developer's computer.
export function isPaymentSandboxEnabled() {
  return process.env.PAYMENT_MODE === 'sandbox' && process.env.NODE_ENV !== 'production'
}
