import { CalendarPlus, MessageCircle, Phone } from 'lucide-react'
import { WHATSAPP_URL } from '@/features/publicSite'

/** Book, call or chat with one thumb on phones */
export function ActionBar() {
  return (
    <nav
      aria-label="Contact us quickly"
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-bg/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <a href="/#booking" className="btn-primary flex-1">
        <CalendarPlus size={18} aria-hidden />
        Book Service
      </a>
      <a href="tel:04327223224" className="btn-outline px-4" aria-label="Call us">
        <Phone size={18} aria-hidden />
      </a>
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn-outline px-4" aria-label="WhatsApp us">
        <MessageCircle size={18} aria-hidden />
      </a>
    </nav>
  )
}
