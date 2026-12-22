import { Factory, Package, PackagePlus, type LucideIcon } from 'lucide-react'
import { useAccess } from '@/features/auth'
import { usePurchases } from '@/features/purchases'
import { useVendors } from '@/features/vendors'
import { useErrorToast } from '@/shared/hooks/useErrorToast'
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
  useErrorToast(parts.error)
  useErrorToast(isGlobal ? vendors.error : null)
  useErrorToast(purchases.error)

  const tabs: { key: InventoryTab; label: string; icon: LucideIcon; count?: number }[] = [
    { key: 'parts', label: 'Parts', icon: Package, count: parts.data?.total },
    ...(isGlobal ? [{ key: 'vendors' as const, label: 'Vendors', icon: Factory, count: vendors.data?.length }] : []),
    { key: 'purchases', label: 'Purchases', icon: PackagePlus, count: purchases.data?.total },
  ]

  return (
    <div className="flex gap-1 overflow-x-auto border-b border-border">
      {tabs.map(item => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={`flex min-h-11 items-center gap-2 px-3 sm:px-4 text-sm font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${tab === item.key ? 'border-brand text-brand-ink' : 'border-transparent text-subtle hover:text-muted'}`}
        >
          <item.icon size={16} aria-hidden />
          {item.label}
          {item.count !== undefined && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-surface-2">{item.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
