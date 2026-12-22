import { DataList } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { Panel } from './Panel'

export function PortalLowStock({ parts }: { parts: Part[] }) {
  if (parts.length === 0) return null

  return (
    <Panel title="⚠ Low Stock" alert>
      <DataList
        layout="cards"
        rows={parts}
        rowKey={part => part._id}
        columns={[]}
        card={part => (
          <div className="flex justify-between items-center gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold">{part.partName}</div>
              <div className="text-xs text-gray-500">{part.brand}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-bold text-red-400">Stock: {part.totalStock}</div>
              <div className="text-xs text-gray-500">Min: {part.minStock}</div>
            </div>
          </div>
        )}
      />
    </Panel>
  )
}
