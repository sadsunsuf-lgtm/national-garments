// Which order status can follow which. Cancelled and delivered orders are final,
// so stock is never put back twice and cancelled orders cannot come back.
export const ALLOWED_ORDER_STATUS_CHANGES: Record<string, string[]> = {
  PENDING_CONFIRMATION: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['DISPATCHED', 'CANCELLED'],
  // Cancelling a dispatched order means the parcel came back, so stock is restored.
  DISPATCHED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
}

export function canChangeOrderStatus(from: string, to: string) {
  if (from === to) return true
  return (ALLOWED_ORDER_STATUS_CHANGES[from] ?? []).includes(to)
}

export function nextOrderStatusOptions(current: string) {
  return [current, ...(ALLOWED_ORDER_STATUS_CHANGES[current] ?? [])]
}
