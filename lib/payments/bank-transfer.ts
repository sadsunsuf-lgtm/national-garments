import crypto from 'node:crypto'
import { STORE_INFO, isBankTransferReady } from '@/lib/store-info'
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentProviderAdapter,
} from './types'

export class BankTransferPaymentAdapter implements PaymentProviderAdapter {
  readonly id = 'BANK_TRANSFER' as const
  readonly providerName = 'bank-transfer'
  readonly isPlaceholder = false

  async initiatePayment(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!isBankTransferReady()) {
      throw new Error('Bank transfer is not available yet.')
    }
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase()

    return {
      provider: this.providerName,
      method: this.id,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING_CONFIRMATION',
      providerReference: `BT-${input.orderNumber}-${suffix}`,
      redirectUrl: null,
      summaryMessage: `Awaiting bank transfer of Rs. ${input.amountPkr.toLocaleString('en-US')} to ${STORE_INFO.bank.bankName}. The order is confirmed once the payment receipt is checked.`,
    }
  }
}
