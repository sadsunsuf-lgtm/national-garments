'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Menu, Search, ShieldCheck, ShoppingBag, User, X } from 'lucide-react'
import { useCart } from './cart-provider'
import { SearchDialog } from './search-dialog'

export interface HeaderUser {
  id: string
  name: string
  email: string
  role: string
}

export function SiteHeaderClient({ user }: { user: HeaderUser | null }) {
  const { totalItems, openDrawer } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // After scrolling, the header turns to frosted glass. Only colours may change
  // here: changing its height moves the scroll position and makes the page shake.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // "/" or Ctrl+K opens search from anywhere (unless typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function openSearch() {
    setMobileMenuOpen(false)
    setSearchOpen(true)
  }

  return (
    <>
      {/* Outside the sticky header, so it scrolls away with the page. */}
      <div className="bg-night px-4 py-2 text-center text-xs tracking-wide text-[#E9E1CC]">
        <span>Cash on delivery across Pakistan</span>
        <span aria-hidden="true" className="mx-3 inline-block h-1 w-1 rotate-45 bg-gold align-middle" />
        <span>Free shipping on orders over Rs 5,000</span>
      </div>

      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled
            ? 'border-gold/30 bg-ivory/70 shadow-[0_10px_30px_-18px_rgba(11,51,40,0.45)] backdrop-blur-xl backdrop-saturate-150'
            : 'border-gold/40 bg-ivory/95'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 py-3.5 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white p-2 text-stone-800 hover:bg-stone-100 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2 sm:gap-2.5" aria-label="National Garments home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.svg" alt="" width={44} height={44} className="h-8 w-8 shrink-0 sm:h-11 sm:w-11" />
              <span className="flex flex-col">
                <span className="whitespace-nowrap font-display text-lg text-night sm:text-[1.7rem] sm:leading-none">
                  National Garments
                </span>
                <span className="mt-1 hidden text-xs text-[#8A6D2C] sm:inline lg:hidden xl:inline">
                  Kids&apos; clothing and Baby Flora
                </span>
              </span>
            </Link>
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-6">
            <Link
              href="/shop"
              className="text-[15px] font-medium text-stone-900 hover:text-emerald-brand"
            >
              Shop All
            </Link>
            <Link
              href="/shop?category=girls"
              className="text-[15px] text-stone-700 hover:text-emerald-brand"
            >
              Girls (Baby Flora)
            </Link>
            <Link
              href="/shop?category=boys"
              className="text-[15px] text-stone-700 hover:text-emerald-brand"
            >
              Boys
            </Link>
            <Link
              href="/brands"
              className="hidden text-[15px] text-stone-700 hover:text-emerald-brand xl:inline"
            >
              Brands
            </Link>
            <Link
              href="/orders/track"
              className="text-[15px] text-stone-700 hover:text-emerald-brand"
            >
              Track Order
            </Link>
            <Link
              href="/contact"
              className="text-[15px] text-stone-700 hover:text-emerald-brand"
            >
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search outfits"
              aria-keyshortcuts="/ Control+K"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white p-2 text-sm text-stone-600 hover:border-gold md:w-36 md:px-4 lg:w-auto lg:p-2 xl:w-52 xl:px-4"
            >
              <Search className="h-4 w-4 text-stone-700" aria-hidden="true" />
              <span className="hidden md:inline lg:hidden xl:inline">Search outfits...</span>
            </button>

            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/30 bg-emerald-50 px-2 py-1.5 2xl:px-3 text-xs font-semibold text-[#0F4C3A] hover:bg-emerald-100"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only 2xl:not-sr-only">Admin</span>
              </Link>
            )}

            <Link
              href={user ? '/account' : '/auth/login'}
              aria-label={user ? 'My account' : undefined}
              className="hidden items-center gap-1.5 rounded-full sm:inline-flex border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:border-gold"
            >
              <User className="h-4 w-4 text-stone-700" aria-hidden="true" />
              <span className={`hidden whitespace-nowrap ${user ? '2xl:inline' : 'sm:inline'}`}>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping bag with ${totalItems} items`}
              className="relative inline-flex items-center gap-2 rounded-full bg-night px-3 py-2 text-xs sm:px-4 font-semibold text-white hover:bg-emerald-brand"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-night">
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
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800"
              >
                Contact us
              </Link>
              <Link
                href={user ? '/account' : '/auth/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-stone-800 sm:hidden"
              >
                {user ? 'My account' : 'Sign in'}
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
        <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      </header>
    </>
  )
}
