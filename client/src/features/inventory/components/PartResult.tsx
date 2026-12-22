import { useState } from 'react'
import type { Part, VendorBatch } from '@/shared/types'
import { sellableBatches } from './stock'

interface PartResultProps {
  part: Part
  onAdd: (batch: VendorBatch, qty: number) => void
}

/** A found part with one row, and so one price, per vendor batch in stock */
export function PartResult({ part, onAdd }: PartResultProps) {
  const [qtys, setQtys] = useState<Record<string, string>>({})
  const batches = sellableBatches(part)
  const hasMultiplePrices = new Set(batches.map(b => b.sellingPrice)).size > 1

  const add = (batch: VendorBatch) => {
    onAdd(batch, Math.max(1, parseInt(qtys[batch._id] ?? '1', 10) || 1))
    setQtys(current => ({ ...current, [batch._id]: '1' }))
  }

  return (
    <div className="bg-surface border border-border rounded-lg overflow-hidden">
      <div className="px-3 py-2 flex items-center justify-between bg-surface-2">
        <div>
          <span className="font-heading font-bold text-amber">{part.partNumber}</span>
          <span className="text-xs text-gray-400 ml-1.5">{part.partName}</span>
          {part.brand && <span className="text-xs text-gray-500 ml-2">{part.brand}</span>}
          {part.shelf && <div className="text-xs text-gray-300">Shelf: {part.shelf}</div>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasMultiplePrices && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber/10 text-amber border border-amber/20">
              {batches.length} prices
            </span>
          )}
          <span className="text-xs text-gray-500">{part.totalStock} in stock</span>
        </div>
      </div>

      {hasMultiplePrices && (
        <div className="px-3 py-1.5 bg-amber/5 border-b border-amber/10">
          <span className="text-[10px] text-amber font-medium">
            ⚠ Multiple prices available — select the correct vendor batch below
          </span>
        </div>
      )}

      {batches.map((batch, i) => (
        <div
          key={batch._id}
          className={`flex items-center gap-3 px-3 py-2.5 border-t border-border/40 ${hasMultiplePrices ? 'hover:bg-surface-2 transition-colors' : ''}`}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-100">{batch.vendorName}</span>
              <span
                className={`font-heading font-bold px-2 py-0.5 rounded-lg text-sm ${
                  hasMultiplePrices ? 'bg-green-500/15 text-green-400 border border-green-500/20' : 'text-green-400'
                }`}
              >
                ₹{batch.sellingPrice.toLocaleString()}
              </span>
              {hasMultiplePrices && i === 0 && (
                <span className="text-[10px] text-gray-600 bg-surface-2 px-1.5 py-0.5 rounded">lowest</span>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {batch.stock} units in stock
              {batch.purchasedAt && (
                <span className="ml-2 opacity-60">
                  · purchased{' '}
                  {new Date(batch.purchasedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </div>
          </div>
          <input
            type="number"
            min="1"
            max={batch.stock}
            aria-label={`Quantity from ${batch.vendorName}`}
            className="input w-14 text-xs py-1 text-center shrink-0"
            value={qtys[batch._id] ?? '1'}
            onChange={e => setQtys(current => ({ ...current, [batch._id]: e.target.value }))}
          />
          <button
            type="button"
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-colors ${
              hasMultiplePrices
                ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                : 'btn-primary'
            }`}
            onClick={() => add(batch)}
          >
            + Add
          </button>
        </div>
      ))}
    </div>
  )
}
