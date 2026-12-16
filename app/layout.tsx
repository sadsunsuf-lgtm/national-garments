import type { Metadata } from 'next'
import { Suspense } from 'react'
import './globals.css'
import { CartProvider } from '@/components/cart-provider'
import { CartDrawer } from '@/components/cart-drawer'
import { SiteHeader } from '@/components/site-header'
import { SiteHeaderClient } from '@/components/site-header-client'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppButton } from '@/components/whatsapp-button'

// Pages show live stock and orders from the database, so render them on each visit.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'National Garments | Kids\' Clothing for Girls (Baby Flora) & Boys',
  description:
    'Kids\' clothing in Pakistan: Baby Flora outfits for girls and kurta shalwar and waistcoat sets for boys. Prices in PKR.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-stone-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F4C3A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <CartProvider>
          <Suspense fallback={<SiteHeaderClient user={null} />}>
            <SiteHeader />
          </Suspense>
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <CartDrawer />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  )
}
