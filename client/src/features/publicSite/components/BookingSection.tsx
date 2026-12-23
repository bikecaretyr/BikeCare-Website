import { BadgeCheck, Smartphone, Wrench, Zap } from 'lucide-react'
import { BookingRequestForm } from './BookingRequestForm'
import { SectionHeading } from './SectionHeading'

const PERKS = [
  { Icon: BadgeCheck, title: 'Free Booking', detail: 'No advance payment required' },
  { Icon: Zap, title: 'Quick Confirmation', detail: 'Admin confirms within 2 hours' },
  { Icon: Wrench, title: 'Certified Mechanics', detail: 'Trained on all major brands' },
  { Icon: Smartphone, title: 'Live Status Updates', detail: 'Track your bike from pickup to delivery' },
]

export function BookingSection() {
  return (
    <section id="booking" className="public-section">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHeading
            tag="Hassle-Free Booking"
            title="Book Your Service"
            intro="Fill in the form and we'll confirm within 2 hours. No payment needed — pay at the workshop."
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {PERKS.map(({ Icon, title, detail }) => (
              <li key={title} className="reveal flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-brand/30 bg-brand/10 text-brand-ink">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <div className="font-semibold">{title}</div>
                  <div className="text-sm text-muted">{detail}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card min-w-0 overflow-hidden shadow-pop">
          <div aria-hidden className="hazard h-1.5" />
          <div className="p-5 sm:p-8">
            <h3 className="display mb-5 text-3xl">Service Booking Form</h3>
            <BookingRequestForm />
          </div>
        </div>
      </div>
    </section>
  )
}
