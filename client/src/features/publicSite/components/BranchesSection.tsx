import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react'
import { QueryState } from '@/shared/ui'
import type { PublicBranch } from '../api'
import { branchMapUrl } from '../maps'
import { usePublicBranches } from '../queries'
import { SectionHeading } from './SectionHeading'

function BranchActions({ branch }: { branch: PublicBranch }) {
  const mapUrl = branchMapUrl(branch)

  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-4">
      {mapUrl && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full"
          aria-label={`Directions to ${branch.name}`}
        >
          <Navigation size={16} aria-hidden />
          Directions
        </a>
      )}
      {branch.phone && (
        <a href={`tel:${branch.phone}`} className="btn-outline flex-1 px-2" aria-label={`Call ${branch.name}`}>
          <Phone size={16} aria-hidden />
          Call
        </a>
      )}
      {branch.whatsapp && (
        <a
          href={`https://wa.me/91${branch.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline px-3"
          aria-label={`WhatsApp ${branch.name}`}
        >
          <MessageCircle size={16} aria-hidden />
        </a>
      )}
    </div>
  )
}

function BranchCard({ branch }: { branch: PublicBranch }) {
  return (
    <li className="reveal card flex flex-col p-5 transition-colors hover:border-brand">
      <MapPin size={24} aria-hidden className="mb-3 text-brand-ink" />
      <h3 className="display mb-2 text-2xl">{branch.name}</h3>
      <address className="mb-3 text-sm not-italic leading-relaxed text-muted">
        {branch.address?.street && <div>{branch.address.street}</div>}
        <div>{[branch.address?.city, branch.address?.pincode].filter(Boolean).join(' — ')}</div>
        {branch.phone && <div className="mt-1 text-brand-ink">{branch.phone}</div>}
      </address>
      {branch.workingHours?.open && (
        <p className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-xs text-muted">
          <Clock size={14} aria-hidden />
          {branch.workingHours.open} – {branch.workingHours.close}
        </p>
      )}
      <BranchActions branch={branch} />
    </li>
  )
}

export function BranchesSection() {
  const { data: branches = [], isLoading, error, refetch } = usePublicBranches()

  return (
    <section id="branches" className="public-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeading tag="Find Us" title="Our Branches" />
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={!branches.length}
          emptyText="No branches listed yet"
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {branches.map(branch => (
              <BranchCard key={branch._id} branch={branch} />
            ))}
          </ul>
        </QueryState>
      </div>
    </section>
  )
}
