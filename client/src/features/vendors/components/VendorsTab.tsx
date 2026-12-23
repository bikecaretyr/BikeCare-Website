import { Factory } from 'lucide-react'
import { useState } from 'react'
import { DataList, QueryState } from '@/shared/ui'
import type { Vendor } from '@/shared/types'
import { useVendors } from '../queries'
import { VendorModal } from './VendorModal'

const branchNames = (vendor: Vendor) => vendor.branches.map(b => (typeof b === 'object' ? b.name : b)).join(', ') || '—'

export function VendorsTab() {
  const { data: vendors = [], isLoading, error, refetch } = useVendors()
  const [modal, setModal] = useState<Vendor | 'new' | null>(null)

  const editButton = (vendor: Vendor) => (
    <button type="button" className="btn-outline px-2 py-1 text-[10px]" onClick={() => setModal(vendor)}>
      Edit
    </button>
  )

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button type="button" className="btn-primary text-xs" onClick={() => setModal('new')}>
          + New Vendor
        </button>
      </div>
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={vendors.length === 0}
        emptyIcon={<Factory size={26} />}
        emptyText="No vendors yet"
      >
        <DataList
          rows={vendors}
          rowKey={vendor => vendor._id}
          columns={[
            { header: 'Vendor', className: 'font-semibold text-sm', cell: v => v.name },
            { header: 'Phone', className: 'text-sm text-muted', cell: v => v.phone || '—' },
            { header: 'Due Days', className: 'text-xs text-muted', cell: v => v.paymentDueDays },
            { header: 'Models', className: 'text-xs text-muted', cell: v => v.vehicleModels.join(', ') || '—' },
            { header: 'Usually supplies', className: 'text-xs text-muted', cell: branchNames },
            { header: 'Actions', cell: editButton },
          ]}
          card={vendor => (
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0 break-words text-xs text-muted">
                <div className="font-semibold text-sm text-fg">{vendor.name}</div>
                <div>
                  {vendor.phone || '—'} · Due days: {vendor.paymentDueDays}
                </div>
                <div>Models: {vendor.vehicleModels.join(', ') || '—'}</div>
                <div>Usually supplies: {branchNames(vendor)}</div>
              </div>
              {editButton(vendor)}
            </div>
          )}
        />
      </QueryState>
      {modal && <VendorModal vendor={modal === 'new' ? undefined : modal} onClose={() => setModal(null)} />}
    </div>
  )
}
