import { BookingRequestForm } from './BookingRequestForm'

const PERKS = [
  ['✅', 'Free Booking', 'No advance payment required'],
  ['⚡', 'Quick Confirmation', 'Admin confirms within 2 hours'],
  ['🔧', 'Certified Mechanics', 'Trained on all major brands'],
  ['📱', 'Live Status Updates', 'Track your bike from pickup to delivery'],
]

export function BookingSection() {
  return (
    <section id="booking" className="py-20 px-6 bg-[#090b10]">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">Hassle-Free Booking</div>
        <h2 className="section-title">Book Your Service</h2>
        <div className="grid md:grid-cols-2 gap-12 mt-10 items-start">
          <div>
            <p className="text-gray-400 text-base leading-relaxed mb-6">
              Fill in the form and we'll confirm within 2 hours. No payment needed — pay at the workshop.
            </p>
            <ul className="space-y-5">
              {PERKS.map(([icon, title, detail]) => (
                <li key={title} className="flex gap-3 items-start">
                  <span className="text-xl mt-0.5">{icon}</span>
                  <div>
                    <div className="font-semibold text-sm">{title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5 sm:p-7 min-w-0">
            <h3 className="font-heading text-lg font-semibold mb-5">Service Booking Form</h3>
            <BookingRequestForm />
          </div>
        </div>
      </div>
    </section>
  )
}
