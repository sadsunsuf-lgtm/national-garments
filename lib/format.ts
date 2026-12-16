export function formatPkr(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0)
  return `Rs. ${safe.toLocaleString('en-US')}`
}

export function parseImagesJson(imagesJson: string): string[] {
  try {
    const parsed = JSON.parse(imagesJson)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)
    }
  } catch {
    // Fallback below
  }
  return ['/file.svg']
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING_CONFIRMATION: {
    label: 'Pending Confirmation',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    description: 'Order received. Our team is verifying details before dispatch.',
  },
  CONFIRMED: {
    label: 'Confirmed',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    description: 'Order verified and being packed at our warehouse.',
  },
  DISPATCHED: {
    label: 'Dispatched',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    description: 'Handed over to courier partner for delivery.',
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Delivered to customer address.',
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    description: 'Order cancelled and reserved stock restored.',
  },
}

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  UNPAID_COD: {
    label: 'Cash on Delivery (Pay Rider)',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300',
  },
  PENDING: {
    label: 'Payment Pending',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  PAID: {
    label: 'Paid',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  FAILED: {
    label: 'Payment Failed',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  REFUNDED: {
    label: 'Refunded',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
  },
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'Cash on Delivery (COD)',
  BANK_TRANSFER: 'Bank Transfer (Meezan Bank)',
  JAZZCASH: 'JazzCash Mobile Account (test mode)',
  EASYPAISA: 'Easypaisa Mobile Account (test mode)',
  CARD_GATEWAY: 'Debit / Credit Card — Hosted Redirect (test mode)',
}
