import { useNavigate } from 'react-router-dom'
import { useParts } from '@/features/inventory'
import { QueryState } from '@/shared/ui'
import { Panel } from './Panel'

/** Hidden when nothing is low */
export function LowStockPanel({ basePath }: { basePath: string }) {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useParts({ lowStock: true, limit: 100 })
  if (data?.rows.length === 0) return null

  return (
    <Panel title="⚠ Low Stock" alert link={{ label: 'Manage →', onClick: () => navigate(`${basePath}/inventory`) }}>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {data?.rows.map(part => (
            <div key={part._id} className="min-w-0 bg-red-500/5 border border-red-500/15 rounded-lg px-3 py-2">
              <div className="text-sm font-semibold truncate">{part.partName}</div>
              <div className="text-xs text-red-400 font-bold">
                Stock: {part.totalStock}
                <span className="text-gray-500 font-normal"> / Min: {part.minStock}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {part.vendorBatches
                  ?.filter(b => b.isActive && b.stock > 0)
                  .map(batch => (
                    <span key={batch._id} className="text-[10px] text-gray-600">
                      {batch.vendorName}: {batch.stock}
                    </span>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </QueryState>
    </Panel>
  )
}
