import { WHATSAPP_URL } from '../whatsapp'
import { ContactForm } from './ContactForm'

const DETAILS = [
  { icon: '📍', label: 'Head Office', value: '4HGM+V8H Thuraiyur, Trichy — 621010' },
  { icon: '📞', label: 'Phone', value: '04327 223 224', href: 'tel:04327223224' },
  { icon: '💬', label: 'WhatsApp', value: '+91 98424 19401', href: WHATSAPP_URL },
  { icon: '✉️', label: 'Email', value: 'bikecaretyr@gmail.com', href: 'mailto:bikecaretyr@gmail.com' },
  { icon: '🕐', label: 'Hours', value: 'Mon–Sat: 9:30 AM – 7:30 PM' },
]

export function ContactSection() {
  return (
    <section id="contact" className="py-20 px-6 bg-[#090b10]">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">Get In Touch</div>
        <h2 className="section-title">Contact Us</h2>
        <div className="grid md:grid-cols-2 gap-12 mt-10 items-start">
          <div className="space-y-5">
            {DETAILS.map(({ icon, label, value, href }) => (
              <div key={label} className="flex gap-3 items-start">
                <span className="text-xl mt-0.5">{icon}</span>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">{label}</div>
                  {href ? (
                    <a href={href} className="text-sm font-medium text-amber hover:underline">
                      {value}
                    </a>
                  ) : (
                    <div className="text-sm font-medium">{value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
