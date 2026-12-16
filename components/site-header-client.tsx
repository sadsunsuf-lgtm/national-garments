'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Menu, Search, ShieldCheck, ShoppingBag, User, X } from 'lucide-react'
import { useCart } from './cart-provider'

export interface HeaderUser {
  id: string
  name: string
  email: string
  role: string
}

export function SiteHeaderClient({ user }: { user: HeaderUser | null }) {
  const { totalItems, openDrawer } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setMobileMenuOpen(false)
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      router.push('/shop')
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF8F5]/95 backdrop-blur">
      <div className="bg-[#0F4C3A] px-4 py-2 text-center text-xs font-medium text-white">
        <span>Cash on Delivery across Pakistan · Free shipping on orders Rs. 5,000+</span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white p-2 text-stone-800 hover:bg-stone-100 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <Link href="/" className="flex items-center gap-2.5" aria-label="National Garments home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.svg" alt="" width={44} height={44} className="h-9 w-9 shrink-0 sm:h-11 sm:w-11" />
            <span className="flex flex-col">
              <span className="whitespace-nowrap font-serif text-lg font-bold tracking-tight text-stone-950 sm:text-2xl">
                National Garments
              </span>
              <span className="hidden text-[11px] font-medium uppercase tracking-widest text-[#0F4C3A] sm:inline lg:hidden xl:inline">
                Kids&apos; Clothing · Baby Flora
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-6">
          <Link
            href="/shop"
            className="text-sm font-semibold text-stone-800 hover:text-[#0F4C3A]"
          >
            Shop All
          </Link>
          <Link
            href="/shop?category=girls"
            className="text-sm font-medium text-stone-700 hover:text-[#0F4C3A]"
          >
            Girls (Baby Flora)
          </Link>
          <Link
            href="/shop?category=boys"
            className="text-sm font-medium text-stone-700 hover:text-[#0F4C3A]"
          >
            Boys
          </Link>
          <Link
            href="/brands"
            className="text-sm font-medium text-stone-700 hover:text-[#0F4C3A]"
          >
            Brands
          </Link>
          <Link
            href="/orders/track"
            className="text-sm font-medium text-stone-700 hover:text-[#0F4C3A]"
          >
            Track Order
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} role="search" className="hidden md:flex items-center">
            <label htmlFor="desktop-search-input" className="sr-only">
              Search clothing, fabrics, or brands
            </label>
            <div className="relative">
              <input
                id="desktop-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frock, kurta, denim..."
                className="w-40 rounded-lg xl:w-52 border border-stone-300 bg-white py-1.5 pl-3 pr-9 text-sm text-stone-900 placeholder:text-stone-500 focus:border-[#0F4C3A] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit catalog search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-stone-600 hover:text-stone-950"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#0F4C3A] hover:bg-emerald-100"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            href={user ? '/account' : '/auth/login'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            <User className="h-4 w-4 text-stone-700" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping bag with ${totalItems} items`}
            className="relative inline-flex items-center gap-2 rounded-lg bg-[#0F4C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3A2C]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-[#0F4C3A]">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-primary-nav"
          className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden"
        >
          <form onSubmit={handleSearch} role="search" className="mb-4 flex gap-2">
            <label htmlFor="mobile-search-input" className="sr-only">
              Search catalog
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search frock, kurta, denim..."
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0F4C3A] px-4 py-2 text-sm font-semibold text-white"
            >
              Search
            </button>
          </form>

          <nav aria-label="Mobile" className="grid grid-cols-2 gap-2">
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-semibold text-stone-900"
            >
              Shop All
            </Link>
            <Link
              href="/shop?category=girls"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800"
            >
              Girls (Baby Flora)
            </Link>
            <Link
              href="/shop?category=boys"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800"
            >
              Boys
            </Link>
            <Link
              href="/brands"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800"
            >
              All Brands
            </Link>
            <Link
              href="/orders/track"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800"
            >
              Track Order
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-[#0F4C3A]"
              >
                Admin Console
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
