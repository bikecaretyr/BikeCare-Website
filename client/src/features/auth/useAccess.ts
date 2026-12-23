import { useAuth } from './AuthContext'

export function useAccess() {
  const { user } = useAuth()
  const role = user?.role
  const branch = user?.branch

  return {
    user,
    role,
    isGlobal: role === 'admin' || role === 'superadmin',
    isManager: role === 'manager',
    isEmployee: role === 'employee',
    isSuperAdmin: role === 'superadmin',
    canManage: !!role && role !== 'employee',
    // An ID right after login, a populated object after a reload
    branchId: typeof branch === 'string' ? branch : branch?._id,
  }
}
