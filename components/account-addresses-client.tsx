'use client'

import React, { useState } from 'react'
import { MapPin, Plus, Trash2 } from 'lucide-react'
import { CITIES_BY_PROVINCE, PAKISTAN_PROVINCES } from '@/lib/pakistan'

export interface AccountAddressItem {
  id: string
  label: string
  fullName: string
  phone: string
  city: string
  province: string
  area: string
  streetAddress: string
  postalCode: string | null
  isDefault: boolean
}

export function AccountAddressesClient({
  initialAddresses,
  defaultName,
  defaultPhone,
}: {
  initialAddresses: AccountAddressItem[]
  defaultName: string
  defaultPhone: string
}) {
  const [addresses, setAddresses] = useState<AccountAddressItem[]>(initialAddresses)
  const [showForm, setShowForm] = useState(false)
  const [label, setLabel] = useState('Home')
  const [fullName, setFullName] = useState(defaultName)
  const [phone, setPhone] = useState(defaultPhone)
  const [province, setProvince] = useState('Punjab')
  const [city, setCity] = useState('Lahore')
  const [area, setArea] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label,
          fullName,
          phone,
          province,
          city,
          area,
          streetAddress,
          isDefault,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to save address.')
      } else {
        setAddresses((prev) => {
          const base = isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev
          return [data.address, ...base]
        })
        setArea('')
        setStreetAddress('')
        setShowForm(false)
      }
    } catch {
      setError('Network error saving address.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/account/addresses/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setAddresses((prev) => prev.filter((a) => a.id !== id))
      }
    } catch {
      // Ignore transient error
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold text-stone-950">Saved Delivery Addresses</h2>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showForm ? 'Cancel' : 'Add Address'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-stone-200 bg-white p-5 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-label" className="block text-xs font-semibold text-stone-800">
                Label
              </label>
              <input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Home / Office"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-name" className="block text-xs font-semibold text-stone-800">
                Recipient Name
              </label>
              <input
                id="addr-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-phone" className="block text-xs font-semibold text-stone-800">
                Mobile Number
              </label>
              <input
                id="addr-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-province" className="block text-xs font-semibold text-stone-800">
                Province
              </label>
              <select
                id="addr-province"
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value)
                  setCity(CITIES_BY_PROVINCE[e.target.value]?.[0] ?? '')
                }}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {PAKISTAN_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="addr-city" className="block text-xs font-semibold text-stone-800">
                City
              </label>
              <select
                id="addr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {(CITIES_BY_PROVINCE[province] ?? []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="addr-area" className="block text-xs font-semibold text-stone-800">
                Area / Sector
              </label>
              <input
                id="addr-area"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="DHA Phase 5 / Clifton Block 2"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="addr-street" className="block text-xs font-semibold text-stone-800">
              Street / House Address
            </label>
            <input
              id="addr-street"
              required
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              placeholder="House no., street, landmark"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-800">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <span>Set as default delivery address</span>
          </label>

          {error && <p className="text-xs text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#0F4C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
          >
            {saving ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No saved delivery addresses yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
            >
              <div className="text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
                  <span className="font-bold text-stone-950">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                      Default
                    </span>
                  )}
                </div>
                <p className="mt-1 font-medium text-stone-800">{addr.fullName}</p>
                <p className="text-xs text-stone-600">{addr.phone}</p>
                <p className="mt-1 text-xs text-stone-700">
                  {addr.streetAddress}, {addr.area}, {addr.city}, {addr.province}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(addr.id)}
                aria-label={`Delete address ${addr.label}`}
                className="rounded p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
