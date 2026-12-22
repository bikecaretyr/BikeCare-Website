import { lazy, type ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { defaultRoute, LoginPage, SuperAdminLoginPage, useAuth } from '@/features/auth'
import { PageLoader } from '@/shared/ui'
import PortalLayout from './layouts/PortalLayout'
import PublicLayout from './layouts/PublicLayout'
import StaffLayout from './layouts/StaffLayout'
import { RequireRole } from './RequireRole'

/** Loads a feature's page only when it is first visited */
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(async () => ({ default: (await load())[name] }))

const HomePage = page(() => import('@/features/publicSite'), 'HomePage')
const DashboardPage = page(() => import('@/features/dashboard'), 'DashboardPage')
const PortalDashboardPage = page(() => import('@/features/dashboard'), 'PortalDashboardPage')
const JobsPage = page(() => import('@/features/jobs'), 'JobsPage')
const NewJobPage = page(() => import('@/features/jobs'), 'NewJobPage')
const BookingsPage = page(() => import('@/features/bookings'), 'BookingsPage')
const InventoryPage = page(() => import('@/features/inventory'), 'InventoryPage')
const SalesPage = page(() => import('@/features/sales'), 'SalesPage')
const ApprovalsPage = page(() => import('@/features/approvals'), 'ApprovalsPage')
const MyRequestsPage = page(() => import('@/features/approvals'), 'MyRequestsPage')
const CreditsPage = page(() => import('@/features/credits'), 'CreditsPage')
const EmployeesPage = page(() => import('@/features/employees'), 'EmployeesPage')
const BranchesPage = page(() => import('@/features/branches'), 'BranchesPage')
const ServicesPage = page(() => import('@/features/services'), 'ServicesPage')
const ReportsPage = page(() => import('@/features/reports'), 'ReportsPage')
const AuditPage = page(() => import('@/features/audit'), 'AuditPage')
const ProfilePage = page(() => import('@/features/profile'), 'ProfilePage')

const PORTAL_PAGES = {
  dashboard: PortalDashboardPage,
  'new-job': NewJobPage,
  bookings: BookingsPage,
  jobs: JobsPage,
  parts: InventoryPage,
  sales: SalesPage,
  requests: MyRequestsPage,
  profile: ProfilePage,
}

const MANAGER_PAGES = {
  dashboard: DashboardPage,
  jobs: JobsPage,
  approvals: ApprovalsPage,
  bookings: BookingsPage,
  inventory: InventoryPage,
  sales: SalesPage,
  employees: EmployeesPage,
  reports: ReportsPage,
  profile: ProfilePage,
}

const ADMIN_PAGES = {
  ...MANAGER_PAGES,
  credits: CreditsPage,
  branches: BranchesPage,
  services: ServicesPage,
  audit: AuditPage,
}

/** The routes under /portal, /admin or /manager */
const area = (base: string, pages: Record<string, ComponentType>) => (
  <>
    <Route index element={<Navigate to={`/${base}/dashboard`} replace />} />
    {Object.entries(pages).map(([path, Page]) => (
      <Route key={path} path={path} element={<Page />} />
    ))}
  </>
)

export function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      <Route path="/login" element={user ? <Navigate to={defaultRoute(user)} replace /> : <LoginPage />} />
      <Route
        path="/superadmin"
        element={user?.role === 'superadmin' ? <Navigate to="/admin/dashboard" replace /> : <SuperAdminLoginPage />}
      />

      <Route
        path="/portal"
        element={
          <RequireRole roles={['employee']}>
            <PortalLayout />
          </RequireRole>
        }
      >
        {area('portal', PORTAL_PAGES)}
      </Route>
      <Route
        path="/admin"
        element={
          <RequireRole roles={['admin', 'superadmin']}>
            <StaffLayout />
          </RequireRole>
        }
      >
        {area('admin', ADMIN_PAGES)}
      </Route>
      <Route
        path="/manager"
        element={
          <RequireRole roles={['manager']}>
            <StaffLayout />
          </RequireRole>
        }
      >
        {area('manager', MANAGER_PAGES)}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
