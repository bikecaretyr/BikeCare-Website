import type { ReactNode } from 'react'
import type { Part } from '@/shared/types'
import { BatchBadges } from './BatchBadges'
import { branchName, isLowStock, sellableBatches } from './stock'

interface PartCardProps {
  part: Part
  showBranch: boolean
  actions?: ReactNode
}

function LowestPrice({ part }: { part: Part }) {
  const prices = sellableBatches(part).map(batch => batch.sellingPrice)
  if (prices.length === 0) return <div className="text-xs text-subtle">No stock</div>
  return (
    <div className="font-heading text-base font-bold text-brand-ink">
      ₹{Math.min(...prices).toLocaleString()}
      {prices.length > 1 && <span className="text-xs text-subtle font-normal ml-1">+</span>}
    </div>
  )
}

export function PartCard({ part, showBranch, actions }: PartCardProps) {
  const low = isLowStock(part)
  return (
    <>
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0 break-words">
          <div className="font-heading font-bold text-brand-ink">{part.partNumber}</div>
          <div className="text-xs text-muted">{part.partName}</div>
          {part.brand && <div className="text-xs text-subtle mt-0.5">{part.brand}</div>}
          {part.shelf && <div className="text-xs text-muted mt-0.5">Shelf: {part.shelf}</div>}
          {showBranch && <div className="text-xs text-subtle mt-0.5">{branchName(part)}</div>}
        </div>
        <div className="text-right shrink-0">
          <LowestPrice part={part} />
        </div>
      </div>

      <div className="flex justify-between items-center mt-2 pt-2 border-t border-border">
        <div className="flex items-center gap-2">
          <span className={`text-xs sm:text-sm font-bold ${low ? 'text-danger' : 'text-muted'}`}>
            Stock: {part.totalStock}
          </span>
          {low && <span className="badge bg-danger/10 text-danger">LOW</span>}
        </div>
        <span className="text-xs text-subtle">Min: {part.minStock}</span>
      </div>

      {sellableBatches(part).length > 0 && (
        <div className="mt-2">
          <BatchBadges part={part} />
        </div>
      )}
      {actions && <div className="mt-3">{actions}</div>}
    </>
  )
}
