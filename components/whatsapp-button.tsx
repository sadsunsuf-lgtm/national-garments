import { MessageCircle } from 'lucide-react'
import { STORE_INFO } from '@/lib/store-info'

export function whatsappLink(message = 'Assalam o Alaikum, I have a question about National Garments.') {
  return `https://wa.me/${STORE_INFO.whatsapp}?text=${encodeURIComponent(message)}`
}

export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#1EBE5A] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp us</span>
    </a>
  )
}
