import { Client } from 'pg'

// Photos uploaded in the admin screen live in the ProductPhoto table. They are
// read and written with `pg` directly, not Prisma: Prisma turns every photo into
// text and back, which is too much work for Cloudflare's free plan (10 ms CPU).

export const PHOTO_ID = /^[a-f0-9]{32}$/
export const MAX_FULL_BYTES = 2_500_000
export const MAX_SMALL_BYTES = 800_000

async function withClient<T>(run: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  try {
    return await run(client)
  } finally {
    await client.end()
  }
}

export async function savePhoto(id: string, full: Buffer, small: Buffer) {
  await withClient((client) =>
    client.query(
      // The phone may send the same photo again after a dropped connection.
      'INSERT INTO "ProductPhoto" ("id", "full", "small") VALUES ($1, $2, $3) ON CONFLICT ("id") DO NOTHING',
      [id, full, small]
    )
  )
}

export async function readPhoto(id: string, size: 'full' | 'small'): Promise<Buffer | null> {
  return withClient(async (client) => {
    // As base64 text: `pg` cannot read raw bytes, and this is shorter than its default hex.
    const result = await client.query<{ data: string }>(
      `SELECT encode("${size}", 'base64') AS data FROM "ProductPhoto" WHERE "id" = $1`,
      [id]
    )
    return result.rows[0] ? Buffer.from(result.rows[0].data, 'base64') : null
  })
}

export function isJpeg(data: Buffer) {
  return data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff
}
