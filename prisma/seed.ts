import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { BOYS_BRAND, KIDS_BRAND, KIDS_CATEGORIES, getKidsProductsSeed } from './kids-catalog'

const prisma = new PrismaClient()

async function seedDemoAccounts() {
  const adminPasswordHash = await bcrypt.hash('Admin@12345', 10)
  const customerPasswordHash = await bcrypt.hash('Customer@12345', 10)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nationalgarments.pk' },
    update: { name: 'Store Admin', role: 'ADMIN' },
    create: {
      name: 'Store Admin',
      email: 'admin@nationalgarments.pk',
      phone: '+923001234567',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  })

  const customerUser = await prisma.user.upsert({
    where: { email: 'ayesha@example.pk' },
    update: { name: 'Ayesha Siddiqui', role: 'CUSTOMER' },
    create: {
      name: 'Ayesha Siddiqui',
      email: 'ayesha@example.pk',
      phone: '+923214567890',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
    },
  })

  await prisma.address.deleteMany({ where: { userId: customerUser.id } })
  await prisma.address.create({
    data: {
      userId: customerUser.id,
      label: 'Home (Lahore)',
      fullName: 'Ayesha Siddiqui',
      phone: '+923214567890',
      city: 'Lahore',
      province: 'Punjab',
      area: 'DHA Phase 5',
      streetAddress: 'House 42-B, Street 9, Sector K',
      postalCode: '54792',
      isDefault: true,
    },
  })
  console.log(`Created demo accounts ${adminUser.email} and ${customerUser.email} (local only).`)
}

async function main() {
  // Demo test accounts are only created on a developer's computer (SQLite file
  // database, not production). The live site never gets them. Create the real
  // admin with: npm run create-admin
  const isLocalDevDatabase =
    process.env.NODE_ENV !== 'production' && (process.env.DATABASE_URL ?? '').startsWith('file:')
  if (isLocalDevDatabase) {
    await seedDemoAccounts()
  }

  // Only the client's own brands. Edit them in kids-catalog.ts.
  const brandData = [KIDS_BRAND, BOYS_BRAND]

  const brands = new Map<string, string>()
  for (const b of brandData) {
    const record = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    })
    brands.set(b.slug, record.id)
  }

  const categoryData = [...KIDS_CATEGORIES]

  const categories = new Map<string, string>()
  for (const c of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    })
    categories.set(c.slug, record.id)
  }

  // Only the client's own products. Edit them in kids-catalog.ts.
  const allProductsSeed = getKidsProductsSeed()

  for (const p of allProductsSeed) {
    const brandId = brands.get(p.brandSlug)!
    const categoryId = categories.get(p.categorySlug)!

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } })
    if (existing && existing.origin !== 'CATALOG') {
      // Changed in the admin screen: what the shop owner saved there wins.
      console.log(`Skipped ${p.slug}: it was edited in the admin screen.`)
    } else if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          brandId,
          categoryId,
          title: p.title,
          description: p.description,
          fabric: p.fabric,
          pieceCount: p.pieceCount,
          careInstructions: p.careInstructions,
          pricePkr: p.pricePkr,
          compareAtPkr: p.compareAtPkr,
          isFeatured: p.isFeatured,
          isActive: p.isActive,
          isPlaceholder: false,
          imagesJson: JSON.stringify(p.images),
        },
      })
      for (const v of p.variants) {
        await prisma.productVariant.upsert({
          where: { sku: v.sku },
          // Stock is not changed for sizes that already exist: it is managed in the admin screen.
          update: {
            productId: existing.id,
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            priceOverridePkr: v.priceOverridePkr,
          },
          create: {
            productId: existing.id,
            sku: v.sku,
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            stock: v.stock,
            priceOverridePkr: v.priceOverridePkr,
          },
        })
      }
    } else {
      await prisma.product.create({
        data: {
          brandId,
          categoryId,
          title: p.title,
          slug: p.slug,
          description: p.description,
          fabric: p.fabric,
          pieceCount: p.pieceCount,
          careInstructions: p.careInstructions,
          pricePkr: p.pricePkr,
          compareAtPkr: p.compareAtPkr,
          isFeatured: p.isFeatured,
          isActive: p.isActive,
          isPlaceholder: false,
          imagesJson: JSON.stringify(p.images),
          variants: {
            create: p.variants,
          },
        },
      })
    }
  }

  // The demo promo codes were removed at the client's request.
  await prisma.promoCode.deleteMany({ where: { code: { in: ['WELCOME10', 'EID500'] } } })

  console.log('Seeded brands, categories and products.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
