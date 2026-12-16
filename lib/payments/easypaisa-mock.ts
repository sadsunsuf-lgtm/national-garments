import crypto from 'node:crypto'
import type {
  PaymentCallbackResult,
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentProviderAdapter,
} from './types'

/**
 * PLACEHOLDER Easypaisa mobile account adapter.
 * Replace with live Easypaisa OpenAPI / Hosted Checkout integration before production.
 */
export class EasypaisaPlaceholderAdapter implements PaymentProviderAdapter {
  readonly id = 'EASYPAISA' as const
  readonly providerName = 'easypaisa-sandbox-placeholder'
  readonly isPlaceholder = true

  async initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const ref = `EP-TEST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      method: this.id,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING_CONFIRMATION',
      providerReference: ref,
      redirectUrl: `/checkout/hosted-payment/${encodeURIComponent(input.orderNumber)}`,
      summaryMessage:
        'Test mode: Easypaisa session created. Redirecting to simulated Easypaisa confirmation screen.',
    }
  }

  async confirmSandboxOutcome(
    orderNumber: string,
    outcome: 'SUCCEED' | 'FAIL'
  ): Promise<PaymentCallbackResult> {
    const txId = `EP-TX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      providerTransactionId: txId,
      paymentStatus: outcome === 'SUCCEED' ? 'PAID' : 'FAILED',
      summaryMessage:
        outcome === 'SUCCEED'
          ? `Test mode: Easypaisa payment confirmed for ${orderNumber}.`
          : `Test mode: Easypaisa payment declined for ${orderNumber}.`,
    }
  }
}
