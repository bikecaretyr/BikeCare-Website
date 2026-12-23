import { CalendarPlus, Search, Zap } from 'lucide-react'
import { BikeArt } from '@/shared/ui'
import { usePublicBranches } from '../queries'
import { QuickTracker } from './QuickTracker'

export function HeroSection() {
  const branches = usePublicBranches().data?.length
  const stats = [
    [branches ? String(branches) : '2+', 'Branches'],
    ['80K+', 'Bikes Serviced'],
    ['15+', 'Mechanics'],
    ['20+yr', 'Experience'],
  ]

  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <div
        aria-hidden
        className="grid-glow absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden
        className="absolute -right-40 -top-40 h-[40rem] w-[40rem] rounded-full bg-orange-600/20 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="animate-rise-in">
          <p className="mb-5 inline-flex -skew-x-6 items-center gap-2 bg-brand px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-black">
            <Zap size={14} aria-hidden />
            Trichy's Trusted Bike Care
          </p>
          <h1 className="display text-[clamp(3.5rem,11vw,7.5rem)]">
            Expert Care
            <br />
            for Your{' '}
            <span className="bg-gradient-to-r from-brand to-orange-500 bg-clip-text text-transparent">Bike</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">Certified mechanics, genuine parts, transparent pricing.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#booking" className="btn-primary px-7 py-3.5 text-base">
              <CalendarPlus size={18} aria-hidden />
              Book a Service
            </a>
            <a href="#track" className="btn-outline px-7 py-3.5 text-base">
              <Search size={18} aria-hidden />
              Track My Bike
            </a>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-4">
          <BikeArt className="w-full max-w-lg" />
          <QuickTracker />
        </div>
      </div>
      <dl className="relative mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse items-center bg-surface px-3 py-6">
            <dt className="mt-1 text-center text-xs uppercase tracking-widest text-subtle">{label}</dt>
            <dd className="display text-5xl text-brand-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
