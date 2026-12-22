import { QuickTracker } from './QuickTracker'

const STATS = [
  ['2+', 'Branches'],
  ['10K+', 'Bikes Serviced'],
  ['15+', 'Mechanics'],
  ['20+yr', 'Experience'],
]

export function HeroSection() {
  return (
    <section className="min-h-[92vh] flex items-center relative overflow-hidden bg-gradient-to-br from-[#090b10] via-surface to-[#1a1200]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(245,158,11,0.07),transparent_60%)]" />
      <div className="absolute right-[-2%] top-1/2 -translate-y-1/2 font-heading text-[clamp(120px,18vw,260px)] font-bold text-amber/[0.04] leading-none pointer-events-none select-none">
        BMS
      </div>
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center w-full py-16 relative">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber/10 border border-amber/25 text-amber px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide mb-5">
            ⚡ Trichy's Trusted Bike Care
          </div>
          <h1 className="font-heading text-[clamp(36px,5vw,64px)] font-bold leading-tight mb-4">
            Expert Care
            <br />
            for Your <span className="text-amber">Bike</span>
          </h1>
          <p className="text-gray-400 text-base leading-relaxed mb-7 max-w-md">
            Certified mechanics, genuine parts, transparent pricing.
          </p>
          <div className="flex gap-3 flex-wrap">
            <a href="#booking" className="btn-primary px-7 py-3.5 text-base">
              📅 Book a Service
            </a>
            <a href="#track" className="btn-outline px-7 py-3.5 text-base">
              🔍 Track My Bike
            </a>
          </div>
          <div className="flex gap-8 mt-10 flex-wrap">
            {STATS.map(([value, label]) => (
              <div key={label} className="text-center">
                <div className="font-heading text-3xl font-bold text-amber">{value}</div>
                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden md:flex justify-center">
          <QuickTracker />
        </div>
      </div>
    </section>
  )
}
