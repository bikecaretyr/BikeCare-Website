import type { User } from '@/shared/types'

export function defaultRoute(user: User | null) {
  if (!user) return '/login'
  if (user.role === 'employee') return '/portal/dashboard'
  if (user.role === 'manager') return '/manager/dashboard'
  return '/admin/dashboard'
}
