import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { PurchasesTab } from '@/features/purchases'
import { VendorsTab } from '@/features/vendors'
import { InventoryTabs, type InventoryTab } from '../components/InventoryTabs'
import { PartFormModal } from '../components/PartFormModal'
import { PartsTab } from '../components/PartsTab'

export function InventoryPage() {
  const { isEmployee } = useAccess()
  const [tab, setTab] = useState<InventoryTab>('parts')
  const [adding, setAdding] = useState(false)

  return (
    <div className={isEmployee ? 'space-y-3' : 'space-y-4 max-w-7xl'}>
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">{isEmployee ? '📦 Inventory' : 'Inventory'}</h1>
        {tab === 'parts' && (
          <button
            type="button"
            className={`btn-primary text-xs ${isEmployee ? 'px-3 py-2' : ''}`}
            onClick={() => setAdding(true)}
          >
            {isEmployee ? '+ Request Part' : '+ New Part'}
          </button>
        )}
      </div>

      {!isEmployee && <InventoryTabs tab={tab} onChange={setTab} />}

      {tab === 'parts' && <PartsTab />}
      {tab === 'vendors' && <VendorsTab />}
      {tab === 'purchases' && <PurchasesTab />}

      {adding && <PartFormModal onClose={() => setAdding(false)} />}
    </div>
  )
}
