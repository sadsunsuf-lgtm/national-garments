import { z } from 'zod'
import { isValidPakistanPhone } from './pakistan'

export const paymentMethodSchema = z.enum(['COD', 'BANK_TRANSFER', 'JAZZCASH', 'EASYPAISA', 'CARD_GATEWAY'])

export const orderStatusSchema = z.enum([
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'DISPATCHED',
  'DELIVERED',
  'CANCELLED',
])

export const paymentStatusSchema = z.enum([
  'UNPAID_COD',
  'PENDING',
  'PAID',
  'FAILED',
  'REFUNDED',
])

export const cartItemInputSchema = z.object({
  variantId: z.string().min(1, 'Variant is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(20, 'Maximum 20 units per item'),
})

export const checkoutQuoteSchema = z.object({
  items: z.array(cartItemInputSchema).min(1, 'Your cart is empty'),
  shippingCity: z.string().trim().min(2, 'Please select or enter your city'),
  shippingProvince: z.string().trim().min(2, 'Please select a province/territory'),
  // Only payment methods that really work can be used at checkout.
  paymentMethod: z.enum(['COD', 'BANK_TRANSFER']).default('COD'),
  promoCode: z.string().trim().max(32).optional().nullable(),
})

export const createOrderSchema = checkoutQuoteSchema.extend({
  customerName: z.string().trim().min(2, 'Full name is required').max(100),
  customerEmail: z.string().trim().email('Please enter a valid email address'),
  customerPhone: z
    .string()
    .trim()
    .refine(isValidPakistanPhone, 'Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567)'),
  shippingArea: z.string().trim().min(2, 'Area / Sector / Town is required').max(100),
  shippingAddress: z.string().trim().min(8, 'Please enter your complete street/house address').max(300),
  deliveryNotes: z.string().trim().max(250).optional().nullable(),
  saveAddress: z.boolean().optional(),
})

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  phone: z
    .string()
    .trim()
    .refine(isValidPakistanPhone, 'Enter a valid Pakistani mobile number (e.g. 03001234567)'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long'),
})

export const addressSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(40),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z.string().trim().refine(isValidPakistanPhone, 'Enter a valid Pakistani mobile number'),
  city: z.string().trim().min(2, 'City is required').max(60),
  province: z.string().trim().min(2, 'Province is required').max(60),
  area: z.string().trim().min(2, 'Area / Sector is required').max(100),
  streetAddress: z.string().trim().min(8, 'Street address is required').max(300),
  postalCode: z.string().trim().max(12).optional().nullable(),
  isDefault: z.boolean().optional(),
})

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4, 'Order number is required').max(32),
  phone: z
    .string()
    .trim()
    .refine(isValidPakistanPhone, 'Enter the full mobile number used at checkout (e.g. 03001234567)'),
})

export const adminUpdateOrderSchema = z.object({
  orderStatus: orderStatusSchema,
  paymentStatus: paymentStatusSchema.optional(),
})

export const adminUpdateVariantStockSchema = z.object({
  variantId: z.string().min(1),
  stock: z.number().int().min(0).max(9999),
})

export const adminToggleProductSchema = z.object({
  productId: z.string().min(1),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
})

// "Add item" / "Edit item" form in the admin screen.
export const adminProductSchema = z.object({
  section: z.enum(['girls', 'boys']),
  title: z.string().trim().min(2, 'Please write the item name.').max(100, 'The item name is too long.'),
  description: z.string().trim().max(1000, 'The description is too long.'),
  fabric: z.string().trim().max(100, 'The fabric text is too long.'),
  careInstructions: z.string().trim().max(200, 'The washing text is too long.'),
  // How much higher the crossed-out price is; 0 = no crossed-out price.
  discountPkr: z.number().int().min(0).max(100000),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  photos: z
    .array(z.string().regex(/^(\/photos\/[a-f0-9]{32}-\d{1,5}x\d{1,5}|\/images\/[\w./-]+)$/, 'Invalid photo.'))
    .min(1, 'Please add at least one photo.')
    .max(10, 'An item can have up to 10 photos.'),
  variants: z
    .array(
      z.object({
        id: z.string().max(40).optional(), // set when this size and colour already exists
        colorName: z.string().trim().min(1, 'Please write the colour name.').max(40),
        colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid colour.'),
        size: z.string().trim().min(1).max(12),
        pricePkr: z.number().int().min(1, 'Please write a price for every size.').max(1000000),
        // null = the shop owner did not touch it, so keep the current count
        // (an order may have changed it meanwhile).
        stock: z.number().int().min(0).max(9999).nullable(),
      })
    )
    .min(1, 'Please choose at least one colour and one size.')
    .max(200, 'Too many sizes and colours for one item.')
    .refine(
      (list) =>
        new Set(list.map((v) => `${v.colorName.toLowerCase()}|${v.size.toLowerCase()}`)).size === list.length,
      'The same colour and size is there twice.'
    ),
})

export type AdminProductInput = z.infer<typeof adminProductSchema>
