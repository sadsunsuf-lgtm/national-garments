import { prisma } from './prisma'
import { getBaseShippingFeePkr } from './pakistan'
import { parseImagesJson } from './format'

export const FREE_SHIPPING_THRESHOLD_PKR = 5000
export const COD_WAIVER_THRESHOLD_PKR = 2500
export const COD_HANDLING_FEE_PKR = 50

export interface QuoteItemInput {
  variantId: string
  quantity: number
}

export interface PricedLineItem {
  productId: string
  productSlug: string
  variantId: string
  sku: string
  productTitle: string
  brandName: string
  size: string
  colorName: string
  colorHex: string
  image: string
  unitPricePkr: number
  quantity: number
  lineTotalPkr: number
  availableStock: number
}

export interface ServerOrderQuote {
  items: PricedLineItem[]
  subtotalPkr: number
  discountPkr: number
  shippingFeePkr: number
  codFeePkr: number
  totalPkr: number
  freeShippingThresholdPkr: number
  freeShippingRemainingPkr: number
  promoApplied: {
    code: string
    description: string
    discountPkr: number
  } | null
  promoError: string | null
}

export class PricingError extends Error {
  statusCode: number
  constructor(message: string, statusCode = 400) {
    super(message)
    this.name = 'PricingError'
    this.statusCode = statusCode
  }
}

export async function calculateServerOrderQuote(params: {
  items: QuoteItemInput[]
  shippingCity: string
  shippingProvince: string
  paymentMethod: 'COD' | 'BANK_TRANSFER' | 'JAZZCASH' | 'EASYPAISA' | 'CARD_GATEWAY'
  promoCode?: string | null
}): Promise<ServerOrderQuote> {
  // Merge duplicate variant IDs safely on the server
  const mergedQuantities = new Map<string, number>()
  for (const item of params.items) {
    const qty = Math.floor(item.quantity)
    if (!Number.isInteger(qty) || qty < 1) {
      throw new PricingError('Item quantity must be at least 1.')
    }
    const nextQty = (mergedQuantities.get(item.variantId) ?? 0) + qty
    if (nextQty > 20) {
      throw new PricingError('Maximum 20 units allowed per item variant in one order.')
    }
    mergedQuantities.set(item.variantId, nextQty)
  }

  const variantIds = Array.from(mergedQuantities.keys())
  if (variantIds.length === 0) {
    throw new PricingError('Your shopping bag is empty.')
  }

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { brand: true },
      },
    },
  })

  const variantMap = new Map(variants.map((v) => [v.id, v]))
  const pricedItems: PricedLineItem[] = []

  for (const [variantId, quantity] of mergedQuantities.entries()) {
    const variant = variantMap.get(variantId)
    if (!variant || !variant.product.isActive) {
      throw new PricingError('One or more selected items are no longer available.', 404)
    }
    if (variant.stock < quantity) {
      throw new PricingError(
        `Insufficient stock for ${variant.product.title} (${variant.size} / ${variant.colorName}). Only ${variant.stock} left.`,
        409
      )
    }

    const unitPricePkr = variant.priceOverridePkr ?? variant.product.pricePkr
    const lineTotalPkr = unitPricePkr * quantity
    const images = parseImagesJson(variant.product.imagesJson)

    pricedItems.push({
      productId: variant.productId,
      productSlug: variant.product.slug,
      variantId: variant.id,
      sku: variant.sku,
      productTitle: variant.product.title,
      brandName: variant.product.brand.name,
      size: variant.size,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      image: images[0],
      unitPricePkr,
      quantity,
      lineTotalPkr,
      availableStock: variant.stock,
    })
  }

  const subtotalPkr = pricedItems.reduce((sum, item) => sum + item.lineTotalPkr, 0)

  let discountPkr = 0
  let promoApplied: ServerOrderQuote['promoApplied'] = null
  let promoError: string | null = null

  const normalizedPromo = params.promoCode?.trim().toUpperCase()
  if (normalizedPromo) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: normalizedPromo },
    })

    if (!promo || !promo.isActive) {
      promoError = `Promo code "${normalizedPromo}" is not valid or inactive.`
    } else if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) {
      promoError = `Promo code "${normalizedPromo}" has expired.`
    } else if (promo.maxUses !== null && promo.usageCount >= promo.maxUses) {
      promoError = `Promo code "${normalizedPromo}" has reached its usage limit.`
    } else if (subtotalPkr < promo.minOrderPkr) {
      promoError = `Promo code "${normalizedPromo}" requires a minimum order of Rs. ${promo.minOrderPkr.toLocaleString('en-US')}.`
    } else {
      if (promo.discountType === 'PERCENT') {
        discountPkr = Math.round((subtotalPkr * promo.discountValue) / 100)
        if (promo.maxDiscountPkr !== null) {
          discountPkr = Math.min(discountPkr, promo.maxDiscountPkr)
        }
      } else {
        discountPkr = promo.discountValue
      }
      discountPkr = Math.min(discountPkr, subtotalPkr)
      promoApplied = {
        code: promo.code,
        description: promo.description,
        discountPkr,
      }
    }
  }

  const baseShipping = getBaseShippingFeePkr(params.shippingCity, params.shippingProvince)
  const shippingFeePkr = subtotalPkr >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : baseShipping
  const codFeePkr =
    params.paymentMethod === 'COD' && subtotalPkr < COD_WAIVER_THRESHOLD_PKR
      ? COD_HANDLING_FEE_PKR
      : 0

  const totalPkr = Math.max(0, subtotalPkr - discountPkr + shippingFeePkr + codFeePkr)
  const freeShippingRemainingPkr = Math.max(0, FREE_SHIPPING_THRESHOLD_PKR - subtotalPkr)

  return {
    items: pricedItems,
    subtotalPkr,
    discountPkr,
    shippingFeePkr,
    codFeePkr,
    totalPkr,
    freeShippingThresholdPkr: FREE_SHIPPING_THRESHOLD_PKR,
    freeShippingRemainingPkr,
    promoApplied,
    promoError,
  }
}
