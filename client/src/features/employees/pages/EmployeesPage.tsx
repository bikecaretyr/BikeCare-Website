import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { QueryState } from '@/shared/ui'
import type { Employee } from '@/shared/types'
import { EmployeeList } from '../components/EmployeeList'
import { EmployeeModal } from '../components/EmployeeModal'
import { ResetPasswordModal } from '../components/ResetPasswordModal'
import { ROLE_LABELS } from '../components/roles'
import { useUsers } from '../queries'

const FILTER_ROLES = ['admin', 'manager', 'employee'] as const

export function EmployeesPage() {
  const { isGlobal } = useAccess()
  const [role, setRole] = useState('')
  const [editing, setEditing] = useState<Employee | 'new' | null>(null)
  const [resetting, setResetting] = useState<Employee | null>(null)
  const { data: employees = [], isLoading, error, refetch } = useUsers({ role })

  return (
    <div className="space-y-4 max-w-7xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">Employees</h1>
        {isGlobal && (
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            + Add Employee
          </button>
        )}
      </div>

      {isGlobal && (
        <select className="input w-auto text-xs" aria-label="Role" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          {FILTER_ROLES.map(value => (
            <option key={value} value={value}>
              {ROLE_LABELS[value]}
            </option>
          ))}
        </select>
      )}

      <div className="md:card">
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={employees.length === 0}
          emptyIcon="👥"
          emptyText="No records found"
        >
          <EmployeeList employees={employees} onEdit={setEditing} onResetPassword={setResetting} />
        </QueryState>
      </div>

      {editing && <EmployeeModal user={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
    </div>
  )
}
