import { DataList, StatusBadge } from '@/shared/ui'
import type { Sale } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'
import { SaleActions, type SaleActionHandlers } from './SaleActions'

interface SaleListProps extends SaleActionHandlers {
  sales: Sale[]
  showBranch: boolean
  cardsOnly: boolean
  onOpen: (sale: Sale) => void
}

const branchName = (sale: Sale) => (typeof sale.branch === 'object' ? sale.branch.name : '—')

function Statuses({ sale }: { sale: Sale }) {
  return (
    <div className="flex flex-wrap gap-1">
      <StatusBadge status={sale.status} />
      <StatusBadge status={sale.paymentStatus} />
    </div>
  )
}

const Balance = ({ sale }: { sale: Sale }) => (
  <span className={sale.balanceAmount > 0 ? 'font-bold text-red-400' : 'text-gray-500'}>
    {fmtRupees(sale.balanceAmount)}
  </span>
)

export function SaleList({ sales, showBranch, cardsOnly, onOpen, ...handlers }: SaleListProps) {
  const columns = [
    {
      header: 'Sale',
      cell: (s: Sale) => (
        <>
          <div className="font-heading font-bold text-amber whitespace-nowrap">{s.saleNo}</div>
          <div className="text-xs text-gray-500 whitespace-nowrap">{fmtDate(s.createdAt)}</div>
        </>
      ),
    },
    {
      header: 'Customer',
      cell: (s: Sale) => (
        <>
          <div>{s.customerName || 'Walk-in customer'}</div>
          <div className="text-xs text-gray-500">{s.customerPhone}</div>
        </>
      ),
    },
    ...(showBranch ? [{ header: 'Branch', cell: branchName }] : []),
    { header: 'Total', cell: (s: Sale) => fmtRupees(s.totalAmount), className: 'whitespace-nowrap' },
    { header: 'Balance', cell: (s: Sale) => <Balance sale={s} />, className: 'whitespace-nowrap' },
    { header: 'Status', cell: (s: Sale) => <Statuses sale={s} /> },
    { header: 'Actions', cell: (s: Sale) => <SaleActions sale={s} {...handlers} /> },
  ]

  const card = (sale: Sale) => (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-heading font-bold text-amber">{sale.saleNo}</div>
          <div className="text-sm text-gray-200 truncate">{sale.customerName || 'Walk-in customer'}</div>
          <div className="text-xs text-gray-500">
            {fmtDate(sale.createdAt)}
            {showBranch && ` · ${branchName(sale)}`}
          </div>
        </div>
        <div className="text-right shrink-0 text-xs">
          <div className="font-heading text-base font-bold">{fmtRupees(sale.totalAmount)}</div>
          <div>
            Balance: <Balance sale={sale} />
          </div>
        </div>
      </div>
      <Statuses sale={sale} />
      <SaleActions sale={sale} {...handlers} />
    </div>
  )

  return (
    <DataList
      rows={sales}
      rowKey={s => s._id}
      columns={columns}
      card={card}
      onRowClick={onOpen}
      layout={cardsOnly ? 'cards' : 'auto'}
    />
  )
}
