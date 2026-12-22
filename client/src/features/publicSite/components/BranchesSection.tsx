import { QueryState } from '@/shared/ui'
import type { Branch } from '@/shared/types'
import { usePublicBranches } from '../queries'

const ACTION = 'px-3 py-1.5 rounded-md text-xs font-semibold hover:brightness-110'
const openTab = (url: string) => window.open(url, '_blank', 'noopener')

function BranchActions({ branch }: { branch: Branch }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {branch.phone && (
        <a href={`tel:${branch.phone}`} aria-label="Call" className={`${ACTION} bg-green-500/10 text-green-400`}>
          📞
        </a>
      )}
      {branch.whatsapp && (
        <button
          type="button"
          aria-label="WhatsApp"
          onClick={() => openTab(`https://wa.me/91${branch.whatsapp}`)}
          className={`${ACTION} bg-[#25d366]/10 text-[#25d366]`}
        >
          💬
        </button>
      )}
      {branch.googleMapsUrl && (
        <button
          type="button"
          aria-label="Open map"
          onClick={() => openTab(branch.googleMapsUrl!)}
          className={`${ACTION} bg-blue-500/10 text-blue-400`}
        >
          🗺
        </button>
      )}
    </div>
  )
}

function BranchCard({ branch }: { branch: Branch }) {
  return (
    <div className="card p-5 hover:border-amber/40 transition-colors">
      <div className="font-heading text-base font-semibold mb-3">📍 {branch.name}</div>
      <div className="text-xs text-gray-400 leading-relaxed mb-3">
        {branch.address?.street && <div>{branch.address.street}</div>}
        <div>
          {branch.address?.city} — {branch.address?.pincode}
        </div>
        {branch.phone && (
          <a href={`tel:${branch.phone}`} className="text-amber hover:underline mt-1 block">
            📞 {branch.phone}
          </a>
        )}
      </div>
      <div className="text-xs bg-surface-3 rounded-lg px-3 py-2 text-gray-500 mb-3">
        🕐 {branch.workingHours?.open} – {branch.workingHours?.close}
      </div>
      <BranchActions branch={branch} />
    </div>
  )
}

export function BranchesSection() {
  const { data: branches = [], isLoading, error, refetch } = usePublicBranches()

  return (
    <section id="branches" className="py-20 px-6 bg-[#090b10]">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">Find Us</div>
        <h2 className="section-title">Our Branches</h2>
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={!branches.length}
          emptyText="No branches listed yet"
          emptyIcon="📍"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {branches.map(branch => (
              <BranchCard key={branch._id} branch={branch} />
            ))}
          </div>
        </QueryState>
      </div>
    </section>
  )
}
