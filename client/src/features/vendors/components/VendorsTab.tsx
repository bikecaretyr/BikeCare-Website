import { useState } from 'react'
import { QueryState, Table, Tr, Td } from '@/shared/ui'
import type { Vendor } from '@/shared/types'
import { useVendors } from '../queries'
import { VendorModal } from './VendorModal'

export function VendorsTab() {
  const { data: vendors = [], isLoading, error, refetch } = useVendors()
  const [modal, setModal] = useState<Vendor | 'new' | null>(null)

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button className="btn-primary text-xs" onClick={() => setModal('new')}>
          + New Vendor
        </button>
      </div>
      <div className="card">
        <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
          <Table
            headers={['Vendor', 'Phone', 'Due Days', 'Models', 'Branches', 'Actions']}
            empty={vendors.length === 0}
          >
            {vendors.map(vendor => (
              <Tr key={vendor._id}>
                <Td className="font-semibold text-sm">{vendor.name}</Td>
                <Td className="text-sm text-gray-400">{vendor.phone || '—'}</Td>
                <Td className="text-xs text-gray-400">{vendor.paymentDueDays}</Td>
                <Td className="text-xs text-gray-400">{vendor.vehicleModels.join(', ') || '—'}</Td>
                <Td className="text-xs text-gray-400">
                  {vendor.branches.map(b => (typeof b === 'object' ? b.name : b)).join(', ') || 'All'}
                </Td>
                <Td>
                  <button className="btn-outline px-2 py-1 text-[10px]" onClick={() => setModal(vendor)}>
                    Edit
                  </button>
                </Td>
              </Tr>
            ))}
          </Table>
        </QueryState>
      </div>
      {modal && <VendorModal vendor={modal === 'new' ? undefined : modal} onClose={() => setModal(null)} />}
    </div>
  )
}
