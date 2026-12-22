import type { Role } from '@/shared/types'

export interface NavItem {
  path: string
  icon: string
  label: string
  /** Header text, when it differs from the menu label */
  title?: string
  badge?: 'pendingApprovals' | 'pendingBookings'
  hidden?: boolean
}

export interface Navigation {
  /** Header text for a path with no item */
  title: string
  logoSubtitle: string
  profile: { path: string; title: string }
  sections: { label: string; items: NavItem[] }[]
}

function staffNavigation(role: 'admin' | 'manager' | 'superadmin'): Navigation {
  const isGlobal = role !== 'manager'
  const base = isGlobal ? '/admin' : '/manager'
  const item = (page: string, icon: string, label: string, extra?: Partial<NavItem>): NavItem => ({
    path: `${base}/${page}`,
    icon,
    label,
    ...extra,
  })
  const adminOnly = (...items: NavItem[]) => (isGlobal ? items : [])

  return {
    title: isGlobal ? 'Admin' : 'Manager',
    logoSubtitle: isGlobal ? 'BMS Admin' : 'BMS Manager',
    profile: { path: `${base}/profile`, title: 'My Profile' },
    sections: [
      { label: 'Overview', items: [item('dashboard', '📊', 'Dashboard'), item('jobs', '📋', 'Job Cards')] },
      {
        label: 'Operations',
        items: [
          item('approvals', '📝', 'Approvals', { badge: 'pendingApprovals' }),
          item('bookings', '📅', 'Bookings', { badge: 'pendingBookings' }),
          ...adminOnly(item('credits', '💳', 'Credit Manager')),
          item('inventory', '📦', 'Inventory'),
          item('sales', '🧾', 'Counter Sales', { hidden: true }),
        ],
      },
      {
        label: 'Management',
        items: [
          item('employees', '👥', 'Employees'),
          ...adminOnly(item('branches', '🏪', 'Branches'), item('services', '⚙️', 'Services')),
        ],
      },
      { label: 'Analytics', items: [item('reports', '📈', 'Reports')] },
      ...(role === 'superadmin' ? [{ label: 'Developer', items: [item('audit', '🔍', 'Audit Logs')] }] : []),
    ],
  }
}

const portalNavigation: Navigation = {
  title: 'BMS Portal',
  logoSubtitle: 'BMS Portal',
  profile: { path: '/portal/profile', title: '👤 Profile' },
  sections: [
    {
      label: 'Menu',
      items: [
        { path: '/portal/dashboard', icon: '📊', label: 'Home', title: '📊 Dashboard' },
        { path: '/portal/new-job', icon: '🔧', label: 'New Job', title: '🔧 New Job Card' },
        { path: '/portal/bookings', icon: '📅', label: 'Bookings', title: '📅 Bookings' },
        { path: '/portal/jobs', icon: '📋', label: 'Jobs', title: '📋 Job List' },
        { path: '/portal/parts', icon: '📦', label: 'Parts', title: '📦 Inventory' },
        { path: '/portal/sales', icon: '🧾', label: 'Sales', title: '🧾 Counter Sales', hidden: true },
        { path: '/portal/requests', icon: '📝', label: 'Requests', title: '📝 My Requests' },
      ],
    },
  ],
}

export function navigationFor(role: Role): Navigation {
  return role === 'employee' ? portalNavigation : staffNavigation(role)
}

export function pageTitle(navigation: Navigation, path: string) {
  if (path === navigation.profile.path) return navigation.profile.title
  const item = navigation.sections.flatMap(s => s.items).find(i => i.path === path)
  return item?.title ?? item?.label ?? navigation.title
}
