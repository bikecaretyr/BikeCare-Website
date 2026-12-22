import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { defaultRoute, useAuth } from '@/features/auth'
import type { Role } from '@/shared/types'

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) return <Navigate to={defaultRoute(user)} replace />
  return <>{children}</>
}
