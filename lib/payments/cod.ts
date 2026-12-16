import crypto from 'node:crypto'
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentProviderAdapter,
} from './types'

export class CodPaymentAdapter implements PaymentProviderAdapter {
  readonly id = 'COD' as const
  readonly providerName = 'cod-pakistan'
  readonly isPlaceholder = false

  async initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase()
    const providerReference = `COD-${input.orderNumber}-${suffix}`

    return {
      provider: this.providerName,
      method: this.id,
      paymentStatus: 'UNPAID_COD',
      orderStatus: 'PENDING_CONFIRMATION',
      providerReference,
      redirectUrl: null,
      summaryMessage: `Cash on Delivery confirmed for Rs. ${input.amountPkr.toLocaleString('en-US')}. Pay the rider upon parcel arrival.`,
    }
  }
}
