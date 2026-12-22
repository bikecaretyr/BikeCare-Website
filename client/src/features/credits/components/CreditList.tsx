import { DataList } from '@/shared/ui'
import type { Branch, CreditRow } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'

const KIND_LABELS: Record<CreditRow['kind'], string> = { job: '🔧 Job', sale: '🧾 Sale' }

function CreditCard({ row, onCollect }: { row: CreditRow; onCollect: (row: CreditRow) => void }) {
  // A sale has no vehicle, so its number is already the heading
  const details = [row.vehicleNumber && row.number, (row.branch as Branch | undefined)?.name ?? '—', fmtDate(row.date)]
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0 break-words">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-base font-bold text-amber">{row.vehicleNumber || row.number}</span>
          <span className="badge bg-gray-500/10 text-gray-400">{KIND_LABELS[row.kind]}</span>
        </div>
        <div className="text-sm text-gray-200">
          {row.customerName || '—'} {row.customerPhone ? `· ${row.customerPhone}` : ''}
        </div>
        <div className="text-xs text-gray-500">{details.filter(Boolean).join(' · ')}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="font-heading text-xl font-bold text-red-400">{fmtRupees(row.balanceAmount)}</div>
        <button type="button" className="btn-success mt-2 text-xs px-3 py-1.5" onClick={() => onCollect(row)}>
          Collect
        </button>
      </div>
    </div>
  )
}

export function CreditList({ rows, onCollect }: { rows: CreditRow[]; onCollect: (row: CreditRow) => void }) {
  return (
    <DataList
      rows={rows}
      rowKey={row => row._id}
      columns={[]}
      card={row => <CreditCard row={row} onCollect={onCollect} />}
      layout="cards"
    />
  )
}
