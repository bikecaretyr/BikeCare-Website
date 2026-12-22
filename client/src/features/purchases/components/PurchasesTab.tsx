import { useState } from 'react'
import { QueryState, Table, Tr, Td } from '@/shared/ui'
import type { PurchaseRow } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { usePurchases } from '../queries'
import { BulkPurchaseModal } from './BulkPurchaseModal'
import { PurchaseDetailModal } from './PurchaseDetailModal'
import { detailsOf, typeOf, vendorName } from './describe'

export function PurchasesTab() {
  const { data, isLoading, error, refetch } = usePurchases({ limit: 100 })
  const [viewing, setViewing] = useState<PurchaseRow | null>(null)
  const [bulk, setBulk] = useState(false)
  const rows = data?.rows ?? []

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button className="btn-primary text-xs" onClick={() => setBulk(true)}>
          + Bulk Purchase
        </button>
      </div>
      <div className="card">
        <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
          <Table
            headers={['Type', 'Details', 'Vendor', 'Qty', 'Total Cost', 'Due Date', 'Paid', 'Actions']}
            empty={rows.length === 0}
          >
            {rows.map(row => (
              <Tr key={row._id}>
                <Td>{typeOf(row)}</Td>
                <Td>{detailsOf(row)}</Td>
                <Td>{vendorName(row)}</Td>
                <Td>{row.items.reduce((sum, item) => sum + item.qty, 0)}</Td>
                <Td>₹{row.totalCost}</Td>
                <Td>{row.paymentDueDate ? fmtDate(row.paymentDueDate) : '—'}</Td>
                <Td>{row.paymentPaid ? 'Yes' : 'No'}</Td>
                <Td>
                  <button className="btn-outline px-2 py-1 text-[10px]" onClick={() => setViewing(row)}>
                    View
                  </button>
                </Td>
              </Tr>
            ))}
          </Table>
        </QueryState>
      </div>
      {viewing && <PurchaseDetailModal purchase={viewing} onClose={() => setViewing(null)} />}
      {bulk && <BulkPurchaseModal onClose={() => setBulk(false)} />}
    </div>
  )
}
