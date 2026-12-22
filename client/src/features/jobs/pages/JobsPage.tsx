import { useAccess } from '@/features/auth'
import { PortalJobList } from './PortalJobList'
import { StaffJobList } from './StaffJobList'

export function JobsPage() {
  return useAccess().isEmployee ? <PortalJobList /> : <StaffJobList />
}
