'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Banknote, CheckCircle2, Lock, XCircle } from 'lucide-react'
import { formatPkr, PAYMENT_METHOD_LABELS } from '@/lib/format'

export function HostedPaymentClient({
  orderNumber,
  totalPkr,
  paymentMethod,
  paymentReference,
  paymentStatus,
  accessToken,
}: {
  accessToken: string
  orderNumber: string
  totalPkr: number
  paymentMethod: string
  paymentReference: string | null
  paymentStatus: string
}) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [failedState, setFailedState] = useState(paymentStatus === 'FAILED')
  const router = useRouter()

  async function handleSimulate(outcome: 'SUCCEED' | 'FAIL') {
    setLoadingAction(outcome)
    setError(null)
    try {
      const res = await fetch('/api/payments/sandbox-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, outcome, accessToken }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not process sandbox callback.')
        setLoadingAction(null)
        return
      }
      if (outcome === 'SUCCEED') {
        router.push(`/orders/confirmation/${encodeURIComponent(orderNumber)}?t=${encodeURIComponent(accessToken)}`)
      } else {
        setFailedState(true)
        setLoadingAction(null)
      }
    } catch {
      setError('Network error communicating with payment adapter.')
      setLoadingAction(null)
    }
  }

  async function handleSwitchToCod() {
    setLoadingAction('COD')
    setError(null)
    try {
      const res = await fetch('/api/payments/switch-cod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, accessToken }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not switch order to Cash on Delivery.')
        setLoadingAction(null)
        return
      }
      router.push(`/orders/confirmation/${encodeURIComponent(orderNumber)}?t=${encodeURIComponent(accessToken)}`)
    } catch {
      setError('Network error switching to COD.')
      setLoadingAction(null)
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-2 text-[#0F4C3A]">
          <Lock className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider">
            External Hosted Gateway Simulation
          </span>
        </div>
        <span className="rounded bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-900">
          TEST MODE
        </span>
      </div>

      <h1 className="mt-5 font-serif text-2xl font-bold text-stone-950">
        {PAYMENT_METHOD_LABELS[paymentMethod] ?? paymentMethod}
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        Order <strong>{orderNumber}</strong> · Session Ref:{' '}
        <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">
          {paymentReference ?? 'PENDING'}
        </code>
      </p>

      <div className="mt-5 rounded-xl bg-[#F3EFE8] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
          Server-Locked Amount Payable
        </p>
        <p className="mt-1 text-3xl font-extrabold text-stone-950">{formatPkr(totalPkr)}</p>
        <p className="mt-2 text-xs text-stone-700">
          Security standard: No card numbers, CVVs, or wallet PINs are collected or stored by National Garments. In production, this screen redirects to your live PayFast, Safepay, JazzCash, or Easypaisa hosted endpoint.
        </p>
      </div>

      {failedState && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Payment authorization declined (sandbox simulation)</p>
            <p className="mt-1 text-xs">
              You can retry authorization below or switch your order to Cash on Delivery so you don&apos;t lose your reserved stock.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-3">
        <button
          type="button"
          disabled={loadingAction !== null}
          onClick={() => handleSimulate('SUCCEED')}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C3A] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#0B3A2C] disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {loadingAction === 'SUCCEED'
              ? 'Authorizing...'
              : 'Authorize Payment (Simulate Success)'}
          </span>
        </button>

        <button
          type="button"
          disabled={loadingAction !== null}
          onClick={() => handleSimulate('FAIL')}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-5 py-3 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          <span>
            {loadingAction === 'FAIL' ? 'Recording failure...' : 'Simulate Declined / Failed Payment'}
          </span>
        </button>

        <button
          type="button"
          disabled={loadingAction !== null}
          onClick={handleSwitchToCod}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 disabled:opacity-60"
        >
          <Banknote className="h-4 w-4" aria-hidden="true" />
          <span>
            {loadingAction === 'COD'
              ? 'Switching to COD...'
              : 'Switch to Cash on Delivery (COD) Instead'}
          </span>
        </button>
      </div>
    </div>
  )
}
