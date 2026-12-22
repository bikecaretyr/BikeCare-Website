import { useAccess } from '@/features/auth'
import { usePurchases } from '@/features/purchases'
import { useVendors } from '@/features/vendors'
import { useParts } from '../queries'

export type InventoryTab = 'parts' | 'vendors' | 'purchases'

interface InventoryTabsProps {
  tab: InventoryTab
  onChange: (tab: InventoryTab) => void
}

/** The tabs of the staff view, each with its number of records */
export function InventoryTabs({ tab, onChange }: InventoryTabsProps) {
  const { isGlobal } = useAccess()
  const parts = useParts({ limit: 1 })
  const vendors = useVendors()
  const purchases = usePurchases({ limit: 1 })

  const tabs: { key: InventoryTab; label: string; count?: number }[] = [
    { key: 'parts', label: '📦 Parts', count: parts.data?.total },
    ...(isGlobal ? [{ key: 'vendors' as const, label: '🏭 Vendors', count: vendors.data?.length }] : []),
    { key: 'purchases', label: '📥 Purchases', count: purchases.data?.total },
  ]

  return (
    <div className="flex gap-1 border-b border-border">
      {tabs.map(item => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={`px-2 sm:px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${tab === item.key ? 'border-amber text-amber' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
        >
          {item.label}
          {item.count !== undefined && (
            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-surface-2">{item.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
