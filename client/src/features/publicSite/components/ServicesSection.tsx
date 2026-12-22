import { QueryState } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { usePublicServices } from '../queries'

const ICONS: Record<string, string> = {
  General: '🔧',
  Repair: '⚙️',
  Electrical: '⚡',
  Body: '🎨',
  Tyres: '🛞',
  'Full Service': '🏆',
  Other: '🔩',
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <div className="bg-[#090b10] border border-border rounded-xl p-5 relative overflow-hidden group hover:-translate-y-1 hover:border-amber/40 hover:shadow-lg hover:shadow-amber/5 transition-all duration-200">
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber to-orange-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="text-3xl mb-3">{ICONS[service.category] || '🔧'}</div>
      <div className="font-heading text-lg font-semibold mb-1">{service.name}</div>
      <p className="text-xs text-gray-400 leading-relaxed mb-4">{service.description}</p>
    </div>
  )
}

export function ServicesSection() {
  const { data: services = [], isLoading, error, refetch } = usePublicServices()

  return (
    <section id="services" className="py-20 px-6 bg-surface">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">What We Offer</div>
        <h2 className="section-title">Our Services</h2>
        <p className="text-gray-400 text-base max-w-xl mb-10">
          Comprehensive two-wheeler care from routine maintenance to full engine overhauls.
        </p>
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={!services.length}
          emptyText="No services listed yet"
          emptyIcon="🔧"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {services.map(service => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        </QueryState>
      </div>
    </section>
  )
}
