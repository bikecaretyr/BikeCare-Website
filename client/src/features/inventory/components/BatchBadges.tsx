import type { Part } from '@/shared/types'
import { sellableBatches } from './stock'

/** Which vendors' batches still have stock, and at what price */
export function BatchBadges({ part }: { part: Part }) {
  const batches = sellableBatches(part)
  if (batches.length === 0) return <span className="text-xs text-gray-600">No active stock</span>
  return (
    <div className="flex flex-wrap gap-1">
      {batches.map(batch => (
        <span key={batch._id} className="text-[10px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded-full">
          {batch.vendorName} · {batch.stock} · ₹{batch.sellingPrice}
        </span>
      ))}
    </div>
  )
}
