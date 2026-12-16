'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { AlertCircle, LogIn } from 'lucide-react'

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Invalid email or password.')
        setLoading(false)
        return
      }

      router.push(callbackUrl)
      router.refresh()
    } catch {
      setError('Unable to sign in right now. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4 sm:p-8"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
            National Garments Account
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-stone-950">Sign In</h1>
          <p className="mt-1 text-xs text-stone-600">
            Access your saved Pakistani delivery addresses, order history, or admin console.
          </p>
        </div>

        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-stone-800">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-stone-800">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-900">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A2C] disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Signing in...' : 'Sign In'}</span>
        </button>

        <p className="text-center text-xs text-stone-600">
          New to National Garments?{' '}
          <Link href="/auth/register" className="font-bold text-[#0F4C3A] hover:underline">
            Create an account
          </Link>
        </p>
      </form>

      {process.env.NODE_ENV !== 'production' && (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <p className="font-bold uppercase tracking-wider">Test accounts (only shown on your computer)</p>
        <div className="mt-2 space-y-1.5">
          <p>
            Customer: <code className="rounded bg-white px-1 py-0.5 font-mono">ayesha@example.pk</code> /{' '}
            <code className="rounded bg-white px-1 py-0.5 font-mono">Customer@12345</code>
          </p>
          <p>
            Admin: <code className="rounded bg-white px-1 py-0.5 font-mono">admin@nationalgarments.pk</code> /{' '}
            <code className="rounded bg-white px-1 py-0.5 font-mono">Admin@12345</code>
          </p>
        </div>
      </div>
      )}
    </div>
  )
}
