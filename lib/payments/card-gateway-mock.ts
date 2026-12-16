import crypto from 'node:crypto'
import type {
  PaymentCallbackResult,
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentProviderAdapter,
} from './types'

/**
 * PLACEHOLDER Hosted Card Gateway adapter (e.g. PayFast Pakistan / Safepay).
 * Security invariant: Card numbers, CVVs, and expiry dates are NEVER collected
 * or stored by this application. Customers are redirected to the provider's hosted page.
 */
export class HostedCardGatewayPlaceholderAdapter implements PaymentProviderAdapter {
  readonly id = 'CARD_GATEWAY' as const
  readonly providerName = 'hosted-card-gateway-placeholder'
  readonly isPlaceholder = true

  async initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const ref = `PG-HOSTED-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      method: this.id,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING_CONFIRMATION',
      providerReference: ref,
      redirectUrl: `/checkout/hosted-payment/${encodeURIComponent(input.orderNumber)}`,
      summaryMessage:
        'Test mode: Hosted Card session initialized. No card data is handled or stored by National Garments.',
    }
  }

  async confirmSandboxOutcome(
    orderNumber: string,
    outcome: 'SUCCEED' | 'FAIL'
  ): Promise<PaymentCallbackResult> {
    const txId = `PG-TX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    return {
      provider: this.providerName,
      providerTransactionId: txId,
      paymentStatus: outcome === 'SUCCEED' ? 'PAID' : 'FAILED',
      summaryMessage:
        outcome === 'SUCCEED'
          ? `Test mode: Hosted card payment captured (tokenized by gateway) for ${orderNumber}.`
          : `Test mode: Hosted card payment cancelled/declined for ${orderNumber}.`,
    }
  }
}
