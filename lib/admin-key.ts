import crypto from 'node:crypto'

// Admin logins use a long random "access password" made by
// `npm run create-admin`. Because it is random and long (about 120 bits),
// a fast SHA-256 hash is safe for it, and checking it takes almost no CPU.
// That matters on Cloudflare's free plan, which stops a request after about
// 10 ms of CPU: a normal bcrypt password check needs about 600 ms.
const PREFIX = 'key$sha256$'
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789' // no 0/O/1/l/I

export function generateAdminAccessPassword(): string {
  // 4 groups of 6 characters, e.g. Hk7mPq-...: easy to copy, about 140 bits.
  const groups: string[] = []
  for (let g = 0; g < 4; g++) {
    let part = ''
    for (let i = 0; i < 6; i++) part += ALPHABET[crypto.randomInt(ALPHABET.length)]
    groups.push(part)
  }
  return groups.join('-')
}

export function hashAdminAccessPassword(password: string): string {
  return PREFIX + crypto.createHash('sha256').update(password.trim()).digest('hex')
}

export function isAdminAccessHash(stored: string): boolean {
  return stored.startsWith(PREFIX)
}

export function verifyAdminAccessPassword(password: string, stored: string): boolean {
  if (!isAdminAccessHash(stored)) return false
  const a = Buffer.from(hashAdminAccessPassword(password).slice(PREFIX.length), 'hex')
  const b = Buffer.from(stored.slice(PREFIX.length), 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
