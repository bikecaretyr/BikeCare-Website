import type { SpareItem } from '@/shared/types'
import { lineTotal } from '@/shared/utils/money'

interface PickedLineProps {
  line: SpareItem
  canEditPrice?: boolean
  onChange: (changes: Partial<SpareItem>) => void
  onRemove: () => void
}

export function PickedLine({ line, canEditPrice, onChange, onRemove }: PickedLineProps) {
  return (
    <div className="flex items-center gap-3 bg-surface-2 border border-border rounded-lg px-3 py-2">
      <div className="flex-1 min-w-0">
        <div>
          <span className="font-heading font-bold text-amber text-sm">{line.partNumber}</span>
          <span className="text-xs text-gray-400 ml-1.5">{line.partName}</span>
        </div>
        <div className="text-xs text-gray-500">
          {line.vendorName} · ₹{line.sellingPrice} each
        </div>
      </div>
      <input
        type="number"
        min="1"
        aria-label="Quantity"
        className="input w-14 text-xs py-1 text-center"
        value={line.qty}
        onChange={e => {
          const qty = parseInt(e.target.value, 10)
          if (qty > 0) onChange({ qty })
        }}
      />
      {canEditPrice && (
        <input
          type="number"
          min="0"
          aria-label="Price"
          className="input w-20 text-xs py-1 text-center"
          value={line.sellingPrice}
          onChange={e => onChange({ sellingPrice: Math.max(0, Number(e.target.value) || 0) })}
        />
      )}
      <div className="text-sm font-bold text-green-400 shrink-0 w-16 text-right">
        ₹{lineTotal(line.sellingPrice, line.qty).toLocaleString()}
      </div>
      <button
        type="button"
        aria-label="Remove part"
        onClick={onRemove}
        className="text-gray-600 hover:text-red-400 transition-colors shrink-0"
      >
        ✕
      </button>
    </div>
  )
}
