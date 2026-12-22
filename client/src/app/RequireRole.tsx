import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { defaultRoute, useAuth } from '@/features/auth'
import { QueryState } from '@/shared/ui'
import type { Role } from '@/shared/types'

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, unreachable, retry } = useAuth()
  // Sending them to sign in would look like being signed out
  if (!user && unreachable) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <QueryState isLoading={false} error={unreachable} onRetry={retry}>
          {null}
        </QueryState>
      </main>
    )
  }
  if (!user || !roles.includes(user.role)) return <Navigate to={defaultRoute(user)} replace />
  return <>{children}</>
}
