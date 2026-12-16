'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { AlertCircle, UserPlus } from 'lucide-react'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not create account.')
        setLoading(false)
        return
      }

      await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      router.push('/account')
      router.refresh()
    } catch {
      setError('Network error during registration.')
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4 sm:p-8"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F4C3A]">
            Join National Garments
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-stone-950">Create Account</h1>
          <p className="mt-1 text-xs text-stone-600">
            Save your Pakistan delivery addresses and view past COD &amp; prepaid orders.
          </p>
        </div>

        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-stone-800">
            Full Name
          </label>
          <input
            id="reg-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bilal Ahmed"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-stone-800">
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.pk"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="block text-xs font-semibold text-stone-800">
            Pakistani Mobile Number
          </label>
          <input
            id="reg-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03001234567"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold text-stone-800">
            Password (min. 8 characters)
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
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
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Creating account...' : 'Create Account'}</span>
        </button>

        <p className="text-center text-xs text-stone-600">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-bold text-[#0F4C3A] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  )
}
