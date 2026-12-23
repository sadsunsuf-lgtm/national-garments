import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'
import { skuPrefix } from './product-options'
import type { AdminProductInput } from './validators'

const BRAND_FOR_SECTION = { girls: 'baby-flora', boys: 'national-garments' } as const

export class AdminProductError extends Error {}

function randomCode() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 5)
}

function slugFor(title: string) {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return `${words || 'item'}-${randomCode()}`
}

async function productFields(input: AdminProductInput) {
  const [brand, category] = await Promise.all([
    prisma.brand.findUnique({ where: { slug: BRAND_FOR_SECTION[input.section] } }),
    prisma.category.findUnique({ where: { slug: input.section } }),
  ])
  if (!brand || !category) throw new AdminProductError('The Girls or Boys section is missing.')
  const basePrice = Math.min(...input.variants.map((v) => v.pricePkr))
  return {
    basePrice,
    fields: {
      brandId: brand.id,
      categoryId: category.id,
      title: input.title,
      description: input.description,
      fabric: input.fabric,
      careInstructions: input.careInstructions,
      pricePkr: basePrice,
      compareAtPkr: input.discountPkr > 0 ? basePrice + input.discountPkr : null,
      isActive: input.isActive,
      isFeatured: input.isFeatured,
      imagesJson: JSON.stringify(input.photos),
    },
  }
}

// The shop lists colours in SKU order, so the number keeps the owner's order.
// The Z puts colours that are added later after the ones that were there.
function newSku(
  product: { slug: string; origin: string },
  colorIndex: number,
  color: string,
  size: string,
  addedLater = false
) {
  const colorCode = skuPrefix(color).replace(/^-+|-+$/g, '')
  const number = (addedLater ? 'Z' : '') + String(colorIndex + 1).padStart(2, '0')
  // Items added here use the short code at the end of their address: NG-6C54E-01-MAROON-14-3D4.
  const item = product.origin === 'ADMIN' ? `NG-${product.slug.slice(-5).toUpperCase()}` : skuPrefix(product.slug)
  return [item, number, colorCode, skuPrefix(size), randomCode().slice(0, 3).toUpperCase()].filter(Boolean).join('-')
}

function colorOrder(input: AdminProductInput) {
  const order = new Map<string, number>()
  for (const v of input.variants) if (!order.has(v.colorName)) order.set(v.colorName, order.size)
  return order
}

export async function createAdminProduct(id: string, input: AdminProductInput) {
  // The phone sends the same id again if the first answer got lost.
  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true, slug: true } })
  if (existing) return existing

  const { basePrice, fields } = await productFields(input)
  const slug = slugFor(input.title)
  const order = colorOrder(input)
  return prisma.product.create({
    data: {
      ...fields,
      id,
      slug,
      origin: 'ADMIN',
      pieceCount: '',
      isPlaceholder: false,
      variants: {
        createMany: {
          data: input.variants.map((v) => ({
            sku: newSku({ slug, origin: 'ADMIN' }, order.get(v.colorName)!, v.colorName, v.size),
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            stock: v.stock ?? 0,
            priceOverridePkr: v.pricePkr === basePrice ? null : v.pricePkr,
          })),
        },
      },
    },
    select: { id: true, slug: true },
  })
}

export async function updateAdminProduct(id: string, input: AdminProductInput) {
  const product = await prisma.product.findUnique({ where: { id }, include: { variants: true } })
  if (!product) throw new AdminProductError('This item no longer exists.')

  const { basePrice, fields } = await productFields(input)
  const current = new Map(product.variants.map((v) => [v.id, v]))
  const order = colorOrder(input)
  const kept = new Set<string>()
  const toCreate: Prisma.ProductVariantCreateManyInput[] = []
  // Sizes that get the same change are saved together, to keep the number of queries low.
  const changes = new Map<string, { ids: string[]; data: Prisma.ProductVariantUpdateManyMutationInput }>()

  for (const v of input.variants) {
    const priceOverridePkr = v.pricePkr === basePrice ? null : v.pricePkr
    const old = v.id ? current.get(v.id) : undefined
    if (!old) {
      toCreate.push({
        productId: id,
        sku: newSku(product, order.get(v.colorName)!, v.colorName, v.size, true),
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        stock: v.stock ?? 0,
        priceOverridePkr,
      })
      continue
    }
    kept.add(old.id)
    const data: Prisma.ProductVariantUpdateManyMutationInput = {}
    if (old.colorName !== v.colorName) data.colorName = v.colorName
    if (old.colorHex !== v.colorHex) data.colorHex = v.colorHex
    if (old.priceOverridePkr !== priceOverridePkr) data.priceOverridePkr = priceOverridePkr
    if (v.stock !== null && old.stock !== v.stock) data.stock = v.stock
    if (Object.keys(data).length === 0) continue
    const key = JSON.stringify(data)
    const group = changes.get(key)
    if (group) group.ids.push(old.id)
    else changes.set(key, { ids: [old.id], data })
  }

  const removed = product.variants.filter((v) => !kept.has(v.id)).map((v) => v.id)

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: { ...fields, ...(product.origin === 'CATALOG' ? { origin: 'CATALOG_EDITED' } : {}) },
    })
    for (const { ids, data } of changes.values()) {
      await tx.productVariant.updateMany({ where: { id: { in: ids } }, data })
    }
    if (removed.length > 0) {
      // A size or colour that is part of an old order must stay for that order;
      // it is shown as sold out instead.
      await tx.productVariant.deleteMany({ where: { id: { in: removed }, orderItems: { none: {} } } })
      await tx.productVariant.updateMany({ where: { id: { in: removed } }, data: { stock: 0 } })
    }
    if (toCreate.length > 0) await tx.productVariant.createMany({ data: toCreate })
  })
  return { id, slug: product.slug }
}

// Only for items added in the admin screen that nobody has ordered. Everything
// else can be hidden: old orders need the item, and the seed would add a
// catalogue item again.
export async function deleteAdminProduct(id: string) {
  const { count } = await prisma.product.deleteMany({
    where: { id, origin: 'ADMIN', orderItems: { none: {} } },
  })
  if (count === 0) throw new AdminProductError('This item cannot be deleted. You can hide it instead.')
}

// Removes photos that no item uses any more. Photos from the last day stay,
// because their item may still be open in the form.
export async function removeUnusedPhotos() {
  await prisma.$executeRaw`
    DELETE FROM "ProductPhoto" ph
    WHERE ph."createdAt" < now() - interval '1 day'
      AND NOT EXISTS (SELECT 1 FROM "Product" p WHERE strpos(p."imagesJson", ph."id") > 0)`
}
