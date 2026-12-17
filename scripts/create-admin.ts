// Creates or updates an admin login and prints a new random access password.
//
// Usage (in the project folder):
//   npm run create-admin -- owner@example.com "Owner Name"
//
// The password is made for you (long and random, so the live site can check it
// quickly on Cloudflare's free plan). It is shown ONCE: copy it somewhere safe.
// Run the command again any time to get a new one (the old one stops working).
import { PrismaClient } from '@prisma/client'
import { generateAdminAccessPassword, hashAdminAccessPassword } from '../lib/admin-key'

const prisma = new PrismaClient()

async function main() {
  const args = process.argv.slice(2)
  const email = (args[0] ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  // Older usage was: email password "Name". If 3 values are given, the middle one is ignored.
  const name = (args.length >= 3 ? args[2] : args[1]) ?? process.env.ADMIN_NAME ?? 'Store Admin'

  if (!email.includes('@')) {
    throw new Error('Give the admin email: npm run create-admin -- email@example.com "Name"')
  }

  const password = generateAdminAccessPassword()
  const passwordHash = hashAdminAccessPassword(password)
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'ADMIN', name },
    create: { email, passwordHash, role: 'ADMIN', name },
  })
  console.log('')
  console.log(`Admin login ready for ${email}`)
  console.log(`Password: ${password}`)
  console.log('')
  console.log('Copy this password now. It is not shown again.')
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
