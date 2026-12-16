import crypto from 'node:crypto'
import type {
  PaymentCallbackResult,
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentProviderAdapter,
} from './types'

/**
 * PLACEHOLDER JazzCash mobile wallet adapter.
 * Replace initiatePayment + webhook signature verification with live JazzCash Merchant API
 * credentials (JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT).
 */
export class JazzCashPlaceholderAdapter implements PaymentProviderAdapter {
  readonly id = 'JAZZCASH' as const
  readonly providerName = 'jazzcash-sandbox-placeholder'
  readonly isPlaceholder = true

  async initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const ref = `JC-TEST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      method: this.id,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING_CONFIRMATION',
      providerReference: ref,
      redirectUrl: `/checkout/hosted-payment/${encodeURIComponent(input.orderNumber)}`,
      summaryMessage:
        'Test mode: JazzCash session created. Redirecting to simulated JazzCash authorization screen.',
    }
  }

  async confirmSandboxOutcome(
    orderNumber: string,
    outcome: 'SUCCEED' | 'FAIL'
  ): Promise<PaymentCallbackResult> {
    const txId = `JC-TX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      providerTransactionId: txId,
      paymentStatus: outcome === 'SUCCEED' ? 'PAID' : 'FAILED',
      summaryMessage:
        outcome === 'SUCCEED'
          ? `Test mode: JazzCash wallet payment authorized for ${orderNumber}.`
          : `Test mode: JazzCash wallet authorization declined for ${orderNumber}.`,
    }
  }
}
