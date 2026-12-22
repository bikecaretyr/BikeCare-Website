import { useState, type FormEvent } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Employee, Role } from '@/shared/types'
import { createUser, updateUser, type UserInput } from '../api'
import { assignableRoles, ROLE_LABELS } from './roles'

const formOf = (user?: Employee) => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  role: user?.role ?? 'employee',
  branch: (typeof user?.branch === 'string' ? user.branch : user?.branch?._id) ?? '',
  password: '',
})

type EmployeeForm = ReturnType<typeof formOf>

function problemWith(form: EmployeeForm, isNew: boolean) {
  if (!form.name || !form.email) return 'Name and email required'
  if (form.role !== 'admin' && !form.branch) return 'Select a branch'
  if (isNew && form.password.length < 8) return 'Password min 8 chars'
  return null
}

/** Adds an employee, or edits `user` when given */
export function EmployeeModal({ user, onClose }: { user?: Employee; onClose: () => void }) {
  const { isSuperAdmin } = useAccess()
  const [form, setForm] = useState(() => formOf(user))
  const set = (field: keyof EmployeeForm) => (value: string) => setForm(f => ({ ...f, [field]: value }))
  // Only the superadmin can change a role after the account exists
  const roleLocked = !!user && !isSuperAdmin
  const roles = roleLocked ? [form.role] : assignableRoles(isSuperAdmin)

  const save = useSave({
    mutationFn: () => {
      const { name, email, phone, role, password } = form
      const body: UserInput = { name, email, phone, role, branch: form.branch || null }
      return user ? updateUser(user._id, body) : createUser({ ...body, password })
    },
    invalidates: ['users'],
    success: user ? 'Updated' : 'Employee created',
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const problem = problemWith(form, !user)
    if (problem) toast(problem, 'error')
    else save.mutate()
  }

  return (
    <Modal open onClose={onClose} title={user ? 'Edit Employee' : 'Add Employee'}>
      <form onSubmit={submit} noValidate>
        <FormGrid>
          <Field label="Full Name" required>
            <input className="input" value={form.name} onChange={e => set('name')(e.target.value)} />
          </Field>
          <Field label="Email" required>
            {/* The server never changes the email of an existing account */}
            <input
              className="input"
              type="email"
              value={form.email}
              disabled={!!user}
              onChange={e => set('email')(e.target.value)}
            />
          </Field>
          <Field label="Phone">
            <input className="input" maxLength={10} value={form.phone} onChange={e => set('phone')(e.target.value)} />
          </Field>
          <Field label="Role">
            <select
              className="input"
              value={form.role}
              disabled={roleLocked}
              onChange={e => set('role')(e.target.value)}
            >
              {roles.map(role => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role as Role]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Branch" required={form.role !== 'admin'}>
            <BranchSelect
              value={form.branch}
              onChange={set('branch')}
              allLabel={form.role === 'admin' ? 'None (All Branches)' : undefined}
            />
          </Field>
          {!user && (
            <Field label="Password" required>
              <input
                className="input"
                type="password"
                placeholder="Min 8 chars"
                value={form.password}
                onChange={e => set('password')(e.target.value)}
              />
            </Field>
          )}
        </FormGrid>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : '💾 Save'}
          </button>
        </FormActions>
      </form>
    </Modal>
  )
}
