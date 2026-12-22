import type { Sale } from '@/shared/types'

export interface SaleActionHandlers {
  onBill: (sale: Sale) => void
  onCollect: (sale: Sale) => void
  /** Left out for those who can't take returns */
  onReturn?: (sale: Sale) => void
}

const button = 'btn-outline px-2 py-1 text-xs'

export function SaleActions({ sale, onBill, onCollect, onReturn }: SaleActionHandlers & { sale: Sale }) {
  return (
    // The row opens the details, so clicks on the buttons stop here
    <div className="flex flex-wrap gap-1.5" onClick={e => e.stopPropagation()}>
      <button type="button" className={button} onClick={() => onBill(sale)}>
        Bill
      </button>
      {sale.balanceAmount > 0 && (
        <button type="button" className="btn-success px-2 py-1 text-xs" onClick={() => onCollect(sale)}>
          Collect
        </button>
      )}
      {onReturn && sale.status !== 'Returned' && (
        <button type="button" className={button} onClick={() => onReturn(sale)}>
          Return
        </button>
      )}
    </div>
  )
}
