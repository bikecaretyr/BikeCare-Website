import type { Role } from '@/shared/types'

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
}

/** Roles the signed-in global user may give to someone */
export const assignableRoles = (isSuperAdmin: boolean): Role[] =>
  isSuperAdmin ? ['admin', 'manager', 'employee'] : ['manager', 'employee']
