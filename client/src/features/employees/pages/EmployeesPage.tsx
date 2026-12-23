import { Users } from 'lucide-react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { PageHeader, QueryState } from '@/shared/ui'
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
    <div className="space-y-4">
      <PageHeader
        title="Employees"
        actions={
          isGlobal && (
            <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
              <Plus size={16} aria-hidden />
              Add Employee
            </button>
          )
        }
      />

      {isGlobal && (
        <select className="input w-full sm:w-52" aria-label="Role" value={role} onChange={e => setRole(e.target.value)}>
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
          emptyIcon={<Users size={26} />}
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
