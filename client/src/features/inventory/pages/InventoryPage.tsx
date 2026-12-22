import { useAccess } from '@/features/auth'
import { PortalParts } from './PortalParts'
import { StockInventory } from './StockInventory'

export function InventoryPage() {
  return useAccess().isEmployee ? <PortalParts /> : <StockInventory />
}
