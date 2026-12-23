import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  ReceiptText,
  ScrollText,
  Settings2,
  Store,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/shared/types'

export interface NavItem {
  path: string
  icon: LucideIcon
  label: string
  /** Header text, when it differs from the menu label */
  title?: string
  badge?: 'pendingApprovals' | 'pendingBookings'
  /** Kept in the bottom bar on phones; the rest go under "More" */
  primary?: boolean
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
  const item = (page: string, icon: LucideIcon, label: string, extra?: Partial<NavItem>): NavItem => ({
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
      {
        label: 'Overview',
        items: [item('dashboard', LayoutDashboard, 'Dashboard'), item('jobs', ClipboardList, 'Job Cards')],
      },
      {
        label: 'Operations',
        items: [
          item('approvals', ClipboardCheck, 'Approvals', { badge: 'pendingApprovals' }),
          item('bookings', CalendarDays, 'Bookings', { badge: 'pendingBookings' }),
          ...adminOnly(item('credits', CreditCard, 'Credit Manager')),
          item('inventory', Package, 'Inventory'),
          item('sales', ReceiptText, 'Counter Sales'),
        ],
      },
      {
        label: 'Management',
        items: [
          item('employees', Users, 'Employees'),
          ...adminOnly(item('branches', Store, 'Branches'), item('services', Settings2, 'Services')),
        ],
      },
      { label: 'Analytics', items: [item('reports', BarChart3, 'Reports')] },
      ...(role === 'superadmin' ? [{ label: 'Developer', items: [item('audit', ScrollText, 'Audit Logs')] }] : []),
    ],
  }
}

const portalNavigation: Navigation = {
  title: 'BMS Portal',
  logoSubtitle: 'BMS Portal',
  profile: { path: '/portal/profile', title: 'Profile' },
  sections: [
    {
      label: 'Menu',
      items: [
        { path: '/portal/dashboard', icon: LayoutDashboard, label: 'Home', title: 'Dashboard', primary: true },
        { path: '/portal/new-job', icon: Wrench, label: 'New Job', title: 'New Job Card', primary: true },
        { path: '/portal/jobs', icon: ClipboardList, label: 'Jobs', title: 'Job List', primary: true },
        { path: '/portal/bookings', icon: CalendarDays, label: 'Bookings', primary: true },
        { path: '/portal/parts', icon: Package, label: 'Parts', title: 'Inventory' },
        { path: '/portal/sales', icon: ReceiptText, label: 'Sales', title: 'Counter Sales' },
        { path: '/portal/requests', icon: ClipboardCheck, label: 'Requests', title: 'My Requests' },
      ],
    },
  ],
}

export function navigationFor(role: Role): Navigation {
  return role === 'employee' ? portalNavigation : staffNavigation(role)
}

/** The menu section and title of a path, for the breadcrumbs */
export function pageCrumbs(navigation: Navigation, path: string): string[] {
  if (path === navigation.profile.path) return [navigation.profile.title]
  for (const section of navigation.sections) {
    const item = section.items.find(i => i.path === path)
    if (item) return [section.label, item.title ?? item.label]
  }
  return [navigation.title]
}
