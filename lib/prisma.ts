import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { cache } from 'react'

// The database is Postgres on Neon (DATABASE_URL in .env locally, and a
// secret in Cloudflare). The pg driver adapter works both in Node (npm run dev)
// and on Cloudflare Workers.
//
// On Cloudflare a database connection cannot be shared between two visitors'
// requests, so a fresh client is made per request (React `cache` reuses it
// inside one page render). Locally one client is reused, as before.

function createClient() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set')
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, maxUses: 1 }),
    // The database is far away (USA), so give multi-step saves like placing an
    // order more time than Prisma's default 5 seconds.
    transactionOptions: { maxWait: 15000, timeout: 30000 },
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

const isCloudflare =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const getRequestClient = cache(createClient)

function getClient(): PrismaClient {
  if (isCloudflare) return getRequestClient()
  globalForPrisma.prisma ??= createClient()
  return globalForPrisma.prisma
}

// Same `prisma` export as before, so no other file has to change.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
