import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { getCloudflareContext } from '@opennextjs/cloudflare'

// The database is Postgres on Neon (DATABASE_URL in .env locally, and a
// secret in Cloudflare).
//
// - On Cloudflare: one client per visitor request, so the queries of a page
//   share a few connections instead of opening one per query. A connection
//   cannot be shared between two requests on Cloudflare.
// - On your computer (npm run dev / start): one shared client.

const isCloudflare =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'

function connectionString() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  return url
}

function createClient() {
  const adapter = new PrismaPg({
    connectionString: connectionString(),
    // Small pool per request on Cloudflare; normal pool on your computer.
    max: isCloudflare ? 3 : 10,
  })
  return new PrismaClient({
    adapter,
    // The database is far away (USA), so give multi-step saves like placing an
    // order more time than Prisma's default 5 seconds.
    transactionOptions: { maxWait: 15000, timeout: 30000 },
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
