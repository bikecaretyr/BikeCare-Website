import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState } from '@/shared/ui'
import { listSales } from '../api'
import { SaleDialogs, type SaleDialog } from '../components/SaleDialogs'
import { SaleFilters, type SaleFilterValues } from '../components/SaleFilters'
import { SaleList } from '../components/SaleList'

export function SalesPage() {
  const { isGlobal, isEmployee, canManage } = useAccess()
  const [filters, setFilters] = useState<SaleFilterValues>({})
  const [dialog, setDialog] = useState<SaleDialog | null>(null)
  const list = usePagedList(['sales', 'page'], listSales, filters)

  // The dialogs stay outside the spaced column, whose margins would shift their overlays
  return (
    <>
      <div className="space-y-4 max-w-6xl">
        <div className="flex items-center justify-between gap-3">
          <h1 className="page-title mb-0">🧾 Counter Sales</h1>
          <button type="button" className="btn-primary" onClick={() => setDialog({ type: 'new' })}>
            + New Sale
          </button>
        </div>
        <SaleFilters
          values={filters}
          onChange={changes => setFilters(current => ({ ...current, ...changes }))}
          showBranch={isGlobal}
        />
        <QueryState
          isLoading={list.isLoading}
          error={list.error}
          onRetry={list.refetch}
          isEmpty={list.rows.length === 0}
          emptyText="No sales found"
          emptyIcon="🧾"
        >
          <SaleList
            sales={list.rows}
            showBranch={isGlobal}
            cardsOnly={isEmployee}
            onOpen={sale => setDialog({ type: 'details', saleId: sale._id })}
            onBill={sale => setDialog({ type: 'bill', saleId: sale._id })}
            onCollect={sale => setDialog({ type: 'collect', sale })}
            onReturn={canManage ? sale => setDialog({ type: 'return', saleId: sale._id }) : undefined}
          />
          <Pagination page={list.page} pages={list.pages} total={list.total} onPage={list.setPage} />
        </QueryState>
      </div>
      <SaleDialogs dialog={dialog} onChange={setDialog} />
    </>
  )
}
