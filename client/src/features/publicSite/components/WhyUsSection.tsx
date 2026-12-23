import { Clock, IndianRupee, Microscope, Settings } from 'lucide-react'

const REASONS = [
  { Icon: Microscope, title: 'Diagnostic Checkup', detail: 'Free 21-point inspection with every service' },
  { Icon: Settings, title: 'Genuine Parts', detail: 'OEM parts from brand distributors' },
  { Icon: IndianRupee, title: 'Transparent Pricing', detail: 'No hidden costs. Detailed invoice every time' },
  { Icon: Clock, title: 'Express Service', detail: 'Most services done within 2–4 hours' },
]

export function WhyUsSection() {
  return (
    <section
      aria-label="Why choose us"
      className="public-section slant relative bg-gradient-to-br from-brand to-orange-600 text-black"
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em]">Why Choose Us</p>
        <h2 className="display mb-10 text-5xl sm:text-6xl">The Balaji Difference</h2>
        <ul className="grid gap-px overflow-hidden rounded-2xl bg-black/20 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map(({ Icon, title, detail }) => (
            <li key={title} className="bg-bg p-6 text-fg">
              <Icon size={30} aria-hidden className="mb-4 text-brand-ink" />
              <h3 className="display mb-2 text-2xl">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
