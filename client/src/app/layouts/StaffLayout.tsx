import { useAuth } from '@/features/auth'
import { navigationFor } from '../navigation'
import { AppShell } from './shell/AppShell'

export default function StaffLayout() {
  const { user } = useAuth()
  if (!user) return null // signed out, the route guard redirects next
  return <AppShell navigation={navigationFor(user.role)} />
}
