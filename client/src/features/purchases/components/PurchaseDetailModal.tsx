import type { ReactNode } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Modal, StatusBadge } from '@/shared/ui'
import type { PurchaseRow } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { markPurchasePaid } from '../api'
import { partName, typeOf, vendorName } from './describe'

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-sm font-medium">{children}</div>
    </div>
  )
}

export function PurchaseDetailModal({ purchase, onClose }: { purchase: PurchaseRow; onClose: () => void }) {
  const pay = useSave({
    mutationFn: () => markPurchasePaid(purchase._id),
    invalidates: ['purchases'],
    success: 'Marked as paid',
    onSuccess: onClose,
  })

  return (
    <Modal open onClose={onClose} title="Purchase Details" wide>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border">
          <Detail label="Type">{typeOf(purchase)}</Detail>
          <Detail label="Vendor">{vendorName(purchase)}</Detail>
          <Detail label="Payment Due Date">{purchase.paymentDueDate ? fmtDate(purchase.paymentDueDate) : '—'}</Detail>
          <Detail label="Payment Status">
            <StatusBadge status={purchase.paymentPaid ? 'Active' : 'Inactive'} />
          </Detail>
        </div>

        <div>
          <div className="text-xs font-medium text-gray-400 mb-2">Items ({purchase.items.length})</div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {purchase.items.map((item, i) => (
              <div key={i} className="bg-surface/50 rounded-lg p-3 border border-border grid grid-cols-4 gap-3">
                <Detail label="Part">{partName(item)}</Detail>
                <Detail label="Quantity">{item.qty}</Detail>
                <Detail label="Purchase Cost">₹{item.purchaseCost}</Detail>
                <Detail label="Selling Price">₹{item.sellingPrice}</Detail>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-4">
            <Detail label="Misc Cost">₹{purchase.miscCost || 0}</Detail>
            <Detail label="Total Items">{purchase.items.reduce((sum, item) => sum + item.qty, 0)}</Detail>
            <Detail label="Total Cost">₹{purchase.totalCost}</Detail>
          </div>
        </div>

        {purchase.notes && (
          <div>
            <div className="text-xs font-medium text-gray-400 mb-2">Notes</div>
            <div className="bg-surface/50 rounded-lg p-3 border border-border text-sm text-gray-300">
              {purchase.notes}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
          {!purchase.paymentPaid && (
            <button className="btn-primary" onClick={() => pay.mutate()} disabled={pay.isPending}>
              Mark as Paid
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}
