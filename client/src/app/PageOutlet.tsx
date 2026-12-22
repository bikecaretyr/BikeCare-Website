import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { ErrorBoundary } from './ErrorBoundary'

const loading = (
  <div className="flex justify-center py-20">
    <Spinner size="lg" />
  </div>
)

/** The current page. The layout stays up while it loads or if it fails */
export function PageOutlet() {
  const { pathname } = useLocation()
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={loading}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  )
}
