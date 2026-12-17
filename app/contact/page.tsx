import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { STORE_INFO } from '@/lib/store-info'
import { whatsappLink } from '@/components/whatsapp-button'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Message National Garments on WhatsApp, call, or email about sizes, colours and orders.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  const ways = [
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      detail: STORE_INFO.phone,
      note: 'The quickest way to ask about sizes, colours or an order.',
      href: whatsappLink(),
      action: 'Message on WhatsApp',
      external: true,
    },
    {
      icon: Phone,
      title: 'Phone',
      detail: STORE_INFO.phone,
      note: 'Call us to place or check an order.',
      href: `tel:${STORE_INFO.phoneIntl}`,
      action: 'Call now',
      external: false,
    },
    {
      icon: Mail,
      title: 'Email',
      detail: STORE_INFO.email,
      note: 'For anything that needs pictures or more detail.',
      href: `mailto:${STORE_INFO.email}`,
      action: 'Send an email',
      external: false,
    },
  ]

  return (
    <div>
      <section className="relative overflow-hidden bg-night text-white">
        <div className="mx-auto grid max-w-7xl items-end gap-10 px-4 pt-14 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
          <div className="pb-14">
            <h1 className="font-display text-5xl sm:text-6xl">Contact us</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#D9D3C3]">
              Questions about a size, a colour or your order? Send us a message and we will help you choose.
            </p>
          </div>
          <div className="relative mx-auto hidden w-48 md:block">
            <span aria-hidden="true" className="arch absolute -inset-2 bottom-0 border border-b-0 border-gold/70" />
            <span className="arch relative block aspect-[3/4] overflow-hidden">
              <Image
                src="/images/hero/boys-brown.jpg"
                alt=""
                width={461}
                height={992}
                sizes="192px"
                className="h-full w-full object-cover object-top"
              />
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="h-1.5 bg-[linear-gradient(90deg,transparent,#C8A250_20%,#E6D3A3_50%,#C8A250_80%,transparent)]" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {ways.map((way) => {
            const Icon = way.icon
            return (
              <div key={way.title} className="flex flex-col rounded-[24px] border border-[#E9E2D2] bg-white p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 text-emerald-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-2xl text-stone-950">{way.title}</h2>
                <p className="mt-1 break-all text-base font-semibold text-emerald-brand">{way.detail}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-stone-700">{way.note}</p>
                <a
                  href={way.href}
                  {...(way.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="mt-6 inline-flex w-fit items-center justify-center rounded-full bg-night px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-brand"
                >
                  {way.action}
                </a>
              </div>
            )
          })}
        </div>

        <p className="mt-10 text-[15px] text-stone-700">
          Already ordered?{' '}
          <Link
            href="/orders/track"
            className="font-medium text-emerald-brand underline decoration-gold decoration-2 underline-offset-4"
          >
            Track your order
          </Link>{' '}
          with your order number and phone number.
        </p>
      </section>
    </div>
  )
}
