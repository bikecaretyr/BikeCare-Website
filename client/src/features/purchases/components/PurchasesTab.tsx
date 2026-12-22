import { PackagePlus } from 'lucide-react'
import { useState } from 'react'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState, SearchInput } from '@/shared/ui'
import { listPurchases } from '../api'
import { BulkPurchaseModal } from './BulkPurchaseModal'
import { DueNotices } from './DueNotices'
import { PurchaseDetailModal } from './PurchaseDetailModal'
import { PurchaseList } from './PurchaseList'

export function PurchasesTab() {
  const [search, setSearch] = useState('')
  const [unpaid, setUnpaid] = useState(false)
  const [viewing, setViewing] = useState<string | null>(null)
  const [bulk, setBulk] = useState(false)
  const purchases = usePagedList(['purchases', 'page'], listPurchases, { search, unpaid })
  const viewed = purchases.rows.find(row => row._id === viewing)

  return (
    <div className="space-y-3">
      <DueNotices summary={purchases.data?.summary} />
      <div className="flex flex-wrap gap-2 items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search vendor or part..."
          className="flex-1 min-w-40 text-xs"
        />
        <select
          className="input w-auto text-xs"
          aria-label="Payment"
          value={unpaid ? 'unpaid' : ''}
          onChange={e => setUnpaid(e.target.value === 'unpaid')}
        >
          <option value="">All payments</option>
          <option value="unpaid">Unpaid only</option>
        </select>
        <button type="button" className="btn-primary text-xs ml-auto" onClick={() => setBulk(true)}>
          + Bulk Purchase
        </button>
      </div>

      <QueryState
        isLoading={purchases.isLoading}
        error={purchases.error}
        onRetry={purchases.refetch}
        isEmpty={purchases.rows.length === 0}
        emptyIcon={<PackagePlus size={26} />}
        emptyText={search || unpaid ? 'No matching purchases' : 'No purchases yet'}
      >
        <PurchaseList rows={purchases.rows} onView={row => setViewing(row._id)} />
        <Pagination page={purchases.page} pages={purchases.pages} total={purchases.total} onPage={purchases.setPage} />
      </QueryState>

      {viewed && <PurchaseDetailModal purchase={viewed} onClose={() => setViewing(null)} />}
      {bulk && <BulkPurchaseModal onClose={() => setBulk(false)} />}
    </div>
  )
}
