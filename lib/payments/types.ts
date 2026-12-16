export type PaymentMethodId = 'COD' | 'BANK_TRANSFER' | 'JAZZCASH' | 'EASYPAISA' | 'CARD_GATEWAY'

export type PaymentStatusId = 'UNPAID_COD' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'

export interface PaymentMethodDescriptor {
  id: PaymentMethodId
  title: string
  subtitle: string
  badge: string
  isPlaceholder: boolean
  providerName: string
}

export interface PaymentInitiationInput {
  orderId: string
  orderNumber: string
  amountPkr: number
  customerPhone: string
  customerEmail: string
}

export interface PaymentInitiationResult {
  provider: string
  method: PaymentMethodId
  paymentStatus: PaymentStatusId
  orderStatus: 'PENDING_CONFIRMATION' | 'CONFIRMED'
  providerReference: string
  redirectUrl: string | null
  summaryMessage: string
}

export interface PaymentCallbackResult {
  provider: string
  providerTransactionId: string
  paymentStatus: 'PAID' | 'FAILED'
  summaryMessage: string
}

export interface PaymentProviderAdapter {
  readonly id: PaymentMethodId
  readonly providerName: string
  readonly isPlaceholder: boolean
  initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult>
  confirmSandboxOutcome?(
    orderNumber: string,
    outcome: 'SUCCEED' | 'FAIL'
  ): Promise<PaymentCallbackResult>
}
