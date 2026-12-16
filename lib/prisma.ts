import { PrismaClient } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaPg } from '@prisma/adapter-pg'
import { getCloudflareContext } from '@opennextjs/cloudflare'

// The database is Postgres on Neon (DATABASE_URL in .env locally, and a
// secret in Cloudflare).
//
// - On Cloudflare: Neon's serverless driver (WebSocket). One client per visitor
//   request, so all queries of a page share one connection. A connection
//   cannot be shared between two requests on Cloudflare.
// - On your computer (npm run dev / start): the normal Postgres driver, with
//   one shared client.

const isCloudflare =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'

function connectionString() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  return url
}

function createClient() {
  const adapter = isCloudflare
    ? new PrismaNeon({ connectionString: connectionString() })
    : new PrismaPg({ connectionString: connectionString() })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

const requestClients = new WeakMap<object, PrismaClient>()
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function getClient(): PrismaClient {
  if (isCloudflare) {
    const { ctx } = getCloudflareContext()
    let client = requestClients.get(ctx)
    if (!client) {
      client = createClient()
      requestClients.set(ctx, client)
    }
    return client
  }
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
