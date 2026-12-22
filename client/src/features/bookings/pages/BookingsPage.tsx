import { useAccess } from '@/features/auth'
import { AdminBookings } from './AdminBookings'
import { ManagerBookings } from './ManagerBookings'
import { PortalBookings } from './PortalBookings'

export function BookingsPage() {
  const { isEmployee, isManager } = useAccess()
  if (isEmployee) return <PortalBookings />
  return isManager ? <ManagerBookings /> : <AdminBookings />
}
