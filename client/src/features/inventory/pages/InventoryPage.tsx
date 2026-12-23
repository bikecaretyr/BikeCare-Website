import { Plus } from 'lucide-react'
import { PageHeader } from '@/shared/ui'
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
    <div className={'space-y-4'}>
      <PageHeader
        title="Inventory"
        actions={
          tab === 'parts' && (
            <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
              <Plus size={16} aria-hidden />
              {isEmployee ? 'Request Part' : 'New Part'}
            </button>
          )
        }
      />

      {!isEmployee && <InventoryTabs tab={tab} onChange={setTab} />}

      {tab === 'parts' && <PartsTab />}
      {tab === 'vendors' && <VendorsTab />}
      {tab === 'purchases' && <PurchasesTab />}

      {adding && <PartFormModal onClose={() => setAdding(false)} />}
    </div>
  )
}
