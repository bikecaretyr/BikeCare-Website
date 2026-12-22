import { DataList, StatusBadge } from '@/shared/ui'
import type { PurchaseRow } from '@/shared/types'
import { detailsOf, dueDate, paymentStatus, quantityOf, typeOf, vendorName } from './describe'

interface PurchaseListProps {
  rows: PurchaseRow[]
  onView: (row: PurchaseRow) => void
}

export function PurchaseList({ rows, onView }: PurchaseListProps) {
  const viewButton = (row: PurchaseRow) => (
    <button type="button" className="btn-outline px-2 py-1 text-[10px]" onClick={() => onView(row)}>
      View
    </button>
  )

  return (
    <DataList
      rows={rows}
      rowKey={row => row._id}
      columns={[
        { header: 'Type', cell: typeOf },
        { header: 'Details', cell: detailsOf },
        { header: 'Vendor', cell: vendorName },
        { header: 'Qty', cell: quantityOf },
        { header: 'Total Cost', cell: row => `₹${row.totalCost}` },
        { header: 'Due Date', cell: dueDate },
        { header: 'Paid', cell: row => <StatusBadge status={paymentStatus(row)} /> },
        { header: 'Actions', cell: viewButton },
      ]}
      card={row => (
        <>
          <div className="flex justify-between items-start gap-3">
            <div className="min-w-0 break-words">
              <div className="font-semibold text-sm text-gray-100">{vendorName(row)}</div>
              <div className="text-xs text-gray-400">
                {typeOf(row)} · {detailsOf(row)}
              </div>
            </div>
            <StatusBadge status={paymentStatus(row)} />
          </div>
          <div className="flex justify-between items-end gap-3 mt-2 pt-2 border-t border-border">
            <div className="text-xs text-gray-500">
              <div>
                Qty: {quantityOf(row)} · <span className="text-gray-100 font-bold">₹{row.totalCost}</span>
              </div>
              <div>Due: {dueDate(row)}</div>
            </div>
            {viewButton(row)}
          </div>
        </>
      )}
    />
  )
}
