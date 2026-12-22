import type { SaleItem } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { lineKey } from '@/shared/utils/money'

interface ReturnLinesProps {
  items: SaleItem[]
  quantities: Record<string, number>
  onChange: (quantities: Record<string, number>) => void
}

export function ReturnLines({ items, quantities, onChange }: ReturnLinesProps) {
  return (
    <div className="space-y-2">
      {items.map(item => {
        const key = lineKey(item)
        const left = item.qty - item.returnedQty
        const set = (value: string) =>
          onChange({ ...quantities, [key]: Math.min(left, Math.max(0, parseInt(value, 10) || 0)) })

        return (
          <div key={key} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2 px-3 py-2">
            <div className="flex-1 min-w-0">
              <div className="text-sm text-fg">
                <span className="font-heading font-bold text-brand-ink">{item.partNumber}</span> {item.partName}
              </div>
              <div className="text-xs text-subtle">
                {fmtRupees(item.sellingPrice)} · Sold {item.qty} · Returned {item.returnedQty}
              </div>
            </div>
            <input
              className="input w-20 py-1 text-center text-xs shrink-0"
              type="number"
              min="0"
              max={left}
              disabled={!left}
              aria-label={`Return quantity for ${item.partName}`}
              value={quantities[key] || ''}
              placeholder="0"
              onChange={e => set(e.target.value)}
            />
          </div>
        )
      })}
    </div>
  )
}
