// Creates or updates the shop's admin login.
//
// Usage (in the project folder):
//   npm run create-admin -- owner@example.com "a-long-strong-password" "Owner Name"
// or set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME in .env and run: npm run create-admin
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const [argEmail, argPassword, argName] = process.argv.slice(2)
  const email = (argEmail ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  const password = argPassword ?? process.env.ADMIN_PASSWORD ?? ''
  const name = argName ?? process.env.ADMIN_NAME ?? 'Store Admin'

  if (!email.includes('@')) {
    throw new Error('Give the admin email: npm run create-admin -- email password "Name"')
  }
  if (password.length < 12) {
    throw new Error('The admin password must be at least 12 characters long.')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'ADMIN', name },
    create: { email, passwordHash, role: 'ADMIN', name },
  })
  console.log(`Admin login ready for ${email}.`)
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
