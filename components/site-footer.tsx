import Link from 'next/link'
import { STORE_INFO, isBankTransferReady } from '@/lib/store-info'
import { whatsappLink } from './whatsapp-button'

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-4 border-gold bg-night text-[#DCD5C3]">
      {/* Huge outlined words drifting sideways */}
      <div aria-hidden="true" className="overflow-hidden border-b border-[#F4EEDF]/10 py-6">
        <div className="marquee-track flex w-max items-center">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="outline-word flex items-center whitespace-nowrap font-display text-6xl leading-none sm:text-8xl">
              <span className="px-8">National Garments</span>
              <span className="inline-block h-3 w-3 rotate-45 bg-gold/40" />
              <span className="px-8">Baby Flora</span>
              <span className="inline-block h-3 w-3 rotate-45 bg-gold/40" />
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.svg" alt="" width={40} height={40} className="h-10 w-10" />
              <p className="font-display text-2xl text-white">National Garments</p>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B9B29F]">
              Kids&apos; clothing: Baby Flora for girls and National Garments for boys. Prices in Pakistani Rupees (PKR).
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg text-gold">
              Shop
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop?category=girls" className="hover:text-white hover:underline">
                  Girls (Baby Flora)
                </Link>
              </li>
              <li>
                <Link href="/shop?category=boys" className="hover:text-white hover:underline">
                  Boys
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white hover:underline">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg text-gold">
              Customer care
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/orders/track" className="hover:text-white hover:underline">
                  Track COD Order
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white hover:underline">
                  Checkout &amp; Shipping Rates
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-white hover:underline">
                  Our Brands
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  Contact us
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white hover:underline">
                  My Account &amp; Addresses
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg text-gold">
              Contact
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCD5C3]">
              <li>
                Phone:{' '}
                <a href={`tel:${STORE_INFO.phoneIntl}`} className="hover:text-white hover:underline">
                  {STORE_INFO.phone}
                </a>
              </li>
              <li>
                WhatsApp:{' '}
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline"
                >
                  {STORE_INFO.phone}
                </a>
              </li>
              <li>
                Email:
                <a href={`mailto:${STORE_INFO.email}`} className="block whitespace-nowrap hover:text-white hover:underline">
                  {STORE_INFO.email}
                </a>
              </li>
              <li>
                Payment: Cash on Delivery{isBankTransferReady() ? ' or bank transfer (Meezan Bank)' : ''}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9C9583] sm:flex-row sm:items-center">
          <p>© 2026 National Garments. Prices in Pakistani Rupees (PKR).</p>
          
        </div>
      </div>
    </footer>
  )
}
