import { useAccess } from '@/features/auth'
import { DataList, StatusBadge } from '@/shared/ui'
import type { Employee } from '@/shared/types'
import { EmployeeActions } from './EmployeeActions'

const branchName = (employee: Employee) =>
  (typeof employee.branch === 'object' && employee.branch?.name) || 'All Branches'

interface EmployeeListProps {
  employees: Employee[]
  onEdit: (employee: Employee) => void
  onResetPassword: (employee: Employee) => void
}

export function EmployeeList({ employees, onEdit, onResetPassword }: EmployeeListProps) {
  const { isGlobal } = useAccess()
  const status = (e: Employee) => <StatusBadge status={e.isActive ? 'Active' : 'Inactive'} />
  const actions = (e: Employee) => <EmployeeActions employee={e} onEdit={onEdit} onResetPassword={onResetPassword} />

  const columns = [
    { header: 'Name', cell: (e: Employee) => e.name, className: 'font-semibold' },
    { header: 'Email', cell: (e: Employee) => e.email, className: 'text-gray-400' },
    { header: 'Role', cell: (e: Employee) => <StatusBadge status={e.role} /> },
    ...(isGlobal ? [{ header: 'Branch', cell: branchName, className: 'text-xs text-gray-400' }] : []),
    { header: 'Status', cell: status },
    ...(isGlobal ? [{ header: 'Actions', cell: actions }] : []),
  ]

  return (
    <DataList
      rows={employees}
      rowKey={e => e._id}
      columns={columns}
      card={e => (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold">{e.name}</div>
              <div className="text-xs text-gray-400 break-all">{e.email}</div>
              {isGlobal && <div className="text-xs text-gray-500">{branchName(e)}</div>}
            </div>
            {status(e)}
          </div>
          <StatusBadge status={e.role} />
          {isGlobal && actions(e)}
        </div>
      )}
    />
  )
}
