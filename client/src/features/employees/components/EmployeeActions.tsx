import { useAccess } from '@/features/auth'
import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { toast } from '@/shared/ui'
import type { Employee } from '@/shared/types'
import { activateUser, deactivateUser, removeUser } from '../api'

interface EmployeeActionsProps {
  employee: Employee
  onEdit: (employee: Employee) => void
  onResetPassword: (employee: Employee) => void
}

/** Only the buttons whose calls the server accepts for the signed-in user */
export function EmployeeActions({ employee, onEdit, onResetPassword }: EmployeeActionsProps) {
  const { user, isSuperAdmin } = useAccess()
  const { confirm, ConfirmDialog } = useConfirm()
  const change = useSave({
    mutationFn: (action: { run: (id: string) => Promise<unknown>; done: string }) => action.run(employee._id),
    invalidates: ['users'],
    onSuccess: (_, action) => toast(action.done, 'success'),
  })

  const isSelf = employee._id === (user?.id ?? user?._id)
  const protectedAccount = !isSuperAdmin && (employee.role === 'admin' || employee.role === 'superadmin')

  const remove = async () => {
    const confirmed = await confirm({
      title: `Remove ${employee.name}?`,
      message: `${employee.name} can no longer sign in. Their records are kept, and you can activate the account again.`,
      danger: true,
    })
    if (confirmed) change.mutate({ run: removeUser, done: 'User removed' })
  }

  if (protectedAccount && !isSelf) return null
  return (
    <div className="flex gap-1.5 flex-wrap">
      <button type="button" className="btn-outline px-2 py-1 text-xs" onClick={() => onEdit(employee)}>
        Edit
      </button>
      <button type="button" className="btn-outline px-2 py-1 text-xs" onClick={() => onResetPassword(employee)}>
        Reset PW
      </button>
      {!protectedAccount && (
        <>
          <button
            type="button"
            className={`${employee.isActive ? 'btn-danger' : 'btn-success'} px-2 py-1 text-xs`}
            disabled={change.isPending}
            onClick={() =>
              change.mutate(
                employee.isActive
                  ? { run: deactivateUser, done: 'User deactivated' }
                  : { run: activateUser, done: 'User activated' }
              )
            }
          >
            {employee.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button type="button" className="btn-danger px-2 py-1 text-xs" disabled={change.isPending} onClick={remove}>
            Remove
          </button>
        </>
      )}
      {ConfirmDialog}
    </div>
  )
}
