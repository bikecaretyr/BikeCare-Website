import { navigationFor } from '../navigation'
import { AppShell } from './shell/AppShell'

const navigation = navigationFor('employee')

export default function PortalLayout() {
  return <AppShell navigation={navigation} bottomNav />
}
