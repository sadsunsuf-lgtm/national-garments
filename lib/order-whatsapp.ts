import { formatPkr } from './format'
import { normalizePakistanPhone } from './pakistan'
import { STORE_INFO } from './store-info'

export interface WhatsAppOrder {
  orderNumber: string
  customerName: string
  customerPhone: string
  shippingAddress: string
  shippingArea: string
  shippingCity: string
  shippingProvince: string
  paymentMethod: string
  paymentStatus: string
  totalPkr: number
  items: { productTitle: string; size: string; colorName: string; quantity: number }[]
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The ready-written message that asks a customer to confirm their website order. */
export function orderConfirmationMessage(order: WhatsAppOrder): string {
  const firstName = oneLine(order.customerName).split(' ')[0]
  const address = [
    order.shippingAddress,
    order.shippingArea,
    order.shippingCity,
    order.shippingProvince,
  ]
    .map(oneLine)
    .join(', ')

  const lines = [
    `Assalam o Alaikum ${firstName},`,
    `Thank you for your order from ${STORE_INFO.name}.`,
    '',
    `*Order ${order.orderNumber}*`,
    ...order.items.map(
      (item) =>
        `- ${oneLine(item.productTitle)}, size ${item.size}, ${item.colorName} x ${item.quantity}`
    ),
    '',
    order.paymentMethod === 'COD'
      ? `*Total: ${formatPkr(order.totalPkr)}* (cash on delivery)`
      : `*Total: ${formatPkr(order.totalPkr)}*`,
    `*Deliver to:* ${address}`,
    '',
    'Please reply *YES* to confirm this order. If the size, colour or address is wrong, tell us here.',
  ]

  if (order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus !== 'PAID') {
    lines.push('', 'Please also send your bank transfer receipt in this chat.')
  }

  return lines.join('\n')
}

/** Opens a WhatsApp chat with the customer, or null if their number can't be used. */
export function orderConfirmationWhatsAppUrl(order: WhatsAppOrder): string | null {
  const phone = normalizePakistanPhone(order.customerPhone)
  if (!/^\+923\d{9}$/.test(phone)) return null
  return `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(orderConfirmationMessage(order))}`
}
