import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { BUSINESS } from '@/shared/constants'
import { mapSearch } from '../maps'
import { WHATSAPP_URL } from '../whatsapp'
import { ContactForm } from './ContactForm'
import { SectionHeading } from './SectionHeading'

const HEAD_OFFICE = '4HGM+V8H Thuraiyur, Trichy — 621010'

const DETAILS = [
  { Icon: MapPin, label: 'Head Office', value: HEAD_OFFICE, href: mapSearch('4HGM+V8H Thuraiyur') },
  { Icon: Phone, label: 'Phone', value: BUSINESS.phone, href: 'tel:04327223224' },
  { Icon: MessageCircle, label: 'WhatsApp', value: '+91 98424 19401', href: WHATSAPP_URL },
  { Icon: Mail, label: 'Email', value: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
  { Icon: Clock, label: 'Hours', value: 'Mon–Sat: 9:30 AM – 7:30 PM' },
]

export function ContactSection() {
  return (
    <section id="contact" className="public-section">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading tag="Get In Touch" title="Contact Us" />
          <ul className="space-y-4">
            {DETAILS.map(({ Icon, label, value, href }) => (
              <li key={label} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand-ink">
                  <Icon size={19} aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wider text-subtle">{label}</div>
                  {href ? (
                    <a
                      href={href}
                      {...(href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' })}
                      className="break-words font-medium hover:text-brand-ink hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <div className="break-words font-medium">{value}</div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
