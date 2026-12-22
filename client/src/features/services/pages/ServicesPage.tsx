import { useState } from 'react'
import { DataList, QueryState, StatusBadge } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { ServiceActions } from '../components/ServiceActions'
import { ServiceModal } from '../components/ServiceModal'
import { useServices } from '../queries'

const title = (s: Service) => (
  <div className="min-w-0">
    <div className="font-semibold text-sm">{s.name}</div>
    <div className="text-xs text-gray-500 line-clamp-2">{s.description}</div>
  </div>
)
const category = (s: Service) => <span className="badge bg-blue-500/10 text-blue-400">{s.category}</span>
const price = (s: Service) => <span className="font-heading font-bold text-amber">{fmtRupees(s.price)}</span>
const status = (s: Service) => <StatusBadge status={s.isActive ? 'Active' : 'Inactive'} />

export function ServicesPage() {
  const { data: services = [], isLoading, error, refetch } = useServices(false)
  const [editing, setEditing] = useState<Service | 'new' | null>(null)
  const actions = (s: Service) => <ServiceActions service={s} onEdit={setEditing} />

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">⚙️ Service Catalog</h1>
        <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
          + Add Service
        </button>
      </div>
      <div className="md:card">
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={services.length === 0}
          emptyIcon="⚙️"
          emptyText="No records found"
        >
          <DataList
            rows={services}
            rowKey={s => s._id}
            columns={[
              { header: 'Name', cell: title },
              { header: 'Category', cell: category },
              { header: 'Price', cell: price },
              { header: 'Duration', cell: s => `${s.durationMinutes} min`, className: 'text-gray-400' },
              { header: 'Status', cell: status },
              { header: 'Actions', cell: actions },
            ]}
            card={s => (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  {title(s)}
                  {status(s)}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  {category(s)}
                  {price(s)}
                  <span>{s.durationMinutes} min</span>
                </div>
                {actions(s)}
              </div>
            )}
          />
        </QueryState>
      </div>

      {editing && <ServiceModal service={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
