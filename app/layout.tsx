import type { Metadata } from 'next'
import { Suspense } from 'react'
import localFont from 'next/font/local'
import './globals.css'
import { CartProvider } from '@/components/cart-provider'
import { CartDrawer } from '@/components/cart-drawer'
import { SiteHeader } from '@/components/site-header'
import { SiteHeaderClient } from '@/components/site-header-client'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { MotionRoot } from '@/components/motion-root'
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl, isIndexingAllowed } from '@/lib/site'

// Marcellus: carved, inscription-like capitals for headings (fits the festive wear).
// Jost: clean geometric sans for everything else.
// Font files are in app/fonts (SIL Open Font License, from Fontsource), so the
// build does not need to download anything from Google.
const marcellus = localFont({
  src: './fonts/marcellus-latin-400.woff2',
  weight: '400',
  display: 'swap',
  variable: '--font-marcellus',
})
const jost = localFont({
  src: './fonts/jost-latin-variable.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-jost',
})

// Pages show live stock and orders from the database, so render them on each visit.
export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl()
  const indexable = isIndexingAllowed()
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "National Garments | Kids' Clothing for Girls (Baby Flora) & Boys",
      template: '%s | National Garments',
    },
    description: SITE_DESCRIPTION,
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_PK',
      url: siteUrl,
      title: "National Garments | Kids' Clothing for Girls & Boys",
      description: SITE_DESCRIPTION,
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'National Garments kids clothing' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: "National Garments | Kids' Clothing for Girls & Boys",
      description: SITE_DESCRIPTION,
      images: ['/og-image.jpg'],
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${marcellus.variable} ${jost.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-ivory font-sans text-stone-900">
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
          <MotionRoot />
        </CartProvider>
      </body>
    </html>
  )
}
