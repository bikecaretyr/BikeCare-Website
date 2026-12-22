import { CircleDot, Cog, PaintBucket, Trophy, Wrench, Zap, type LucideIcon } from 'lucide-react'
import { QueryState } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { usePublicServices } from '../queries'
import { SectionHeading } from './SectionHeading'

const ICONS: Record<string, LucideIcon> = {
  General: Wrench,
  Repair: Cog,
  Electrical: Zap,
  Body: PaintBucket,
  Tyres: CircleDot,
  'Full Service': Trophy,
}

function ServiceCard({ service, number }: { service: Service; number: number }) {
  const Icon = ICONS[service.category] ?? Wrench
  return (
    <li className="reveal group relative overflow-hidden rounded-2xl border border-border bg-bg p-6 transition-colors hover:border-brand">
      {/* Decoration, so it is drawn by CSS rather than put in the text */}
      <span
        aria-hidden
        data-number={String(number).padStart(2, '0')}
        className="display absolute -right-1 -top-3 text-8xl text-fg/[0.05] before:content-[attr(data-number)]"
      />
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-brand/10 text-brand-ink transition-colors group-hover:bg-brand group-hover:text-black">
        <Icon size={24} aria-hidden />
      </div>
      <h3 className="display mb-2 text-2xl">{service.name}</h3>
      <p className="text-sm leading-relaxed text-muted">{service.description}</p>
    </li>
  )
}

export function ServicesSection() {
  const { data: services = [], isLoading, error, refetch } = usePublicServices()

  return (
    <section id="services" className="public-section slant relative bg-surface">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          tag="What We Offer"
          title="Our Services"
          intro="Comprehensive two-wheeler care from routine maintenance to full engine overhauls."
        />
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={!services.length}
          emptyText="No services listed yet"
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, i) => (
              <ServiceCard key={service._id} service={service} number={i + 1} />
            ))}
          </ul>
        </QueryState>
      </div>
    </section>
  )
}
