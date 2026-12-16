import { CodPaymentAdapter } from './cod'
import { BankTransferPaymentAdapter } from './bank-transfer'
import { isBankTransferReady } from '@/lib/store-info'
import { JazzCashPlaceholderAdapter } from './jazzcash-mock'
import { EasypaisaPlaceholderAdapter } from './easypaisa-mock'
import { HostedCardGatewayPlaceholderAdapter } from './card-gateway-mock'
import type { PaymentMethodDescriptor, PaymentMethodId, PaymentProviderAdapter } from './types'

const ADAPTERS: Record<PaymentMethodId, PaymentProviderAdapter> = {
  COD: new CodPaymentAdapter(),
  BANK_TRANSFER: new BankTransferPaymentAdapter(),
  JAZZCASH: new JazzCashPlaceholderAdapter(),
  EASYPAISA: new EasypaisaPlaceholderAdapter(),
  CARD_GATEWAY: new HostedCardGatewayPlaceholderAdapter(),
}

const ALL_PAYMENT_METHOD_OPTIONS: PaymentMethodDescriptor[] = [
  {
    id: 'COD',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay in cash to the courier rider at your doorstep anywhere in Pakistan. Free COD fee on orders Rs. 2,500+.',
    badge: 'Recommended',
    isPlaceholder: false,
    providerName: 'cod-pakistan',
  },
  {
    id: 'BANK_TRANSFER',
    title: 'Bank Transfer (Meezan Bank)',
    subtitle: 'Transfer the total to our Meezan Bank account. Account details are shown after you place the order.',
    badge: 'Bank',
    isPlaceholder: false,
    providerName: 'bank-transfer',
  },
]

// JazzCash, Easypaisa and card are test-only adapters and are not offered until a real
// gateway with signed webhooks is connected.
// Bank transfer only shows once the bank details are filled in lib/store-info.ts.
export const PAYMENT_METHOD_OPTIONS = ALL_PAYMENT_METHOD_OPTIONS.filter(
  (option) => option.id !== 'BANK_TRANSFER' || isBankTransferReady()
)

export function getPaymentAdapter(method: PaymentMethodId): PaymentProviderAdapter {
  const adapter = ADAPTERS[method]
  if (!adapter) {
    throw new Error(`Unsupported payment method: ${method}`)
  }
  return adapter
}
